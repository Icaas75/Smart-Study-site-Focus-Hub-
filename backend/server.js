import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './models/User.js';
import UserProgress from './models/UserProgress.js';
import ChatSession from './models/ChatSession.js';
import Curriculum from './models/Curriculum.js';
import { ensureCurriculumSeeded } from './lib/curriculumSeed.js';
import { migrateMissingUserRoles } from './lib/migrateUserRoles.js';
import {
    applyEnvRoles,
    resolveUserByEmail,
    userIsTeacher,
    canAccessAdminPanel,
    filterCurriculumForUser,
    mergeTeacherCurriculum,
    pickEditableCurriculum,
    getAssignedSubjects,
    publicUserFields
} from './lib/roles.js';
import { getInviteByToken, acceptTeacherInvite, userMustCompleteInvite } from './lib/teacherInvite.js';
import { getAdminInviteByToken, acceptAdminInvite } from './lib/adminInvite.js';
import { validateCurriculum } from './lib/validateCurriculum.js';
import adminRouter from './routes/admin.js';
import { OAuth2Client } from 'google-auth-library';

// Initialize Google OAuth2 Client
const oauthClient = new OAuth2Client();

// 1. ES MODULE FIXES
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 2. LOAD ENVIRONMENT VARIABLES
dotenv.config({ path: path.join(__dirname, '.env') });

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/focustudy';

function authPayload(user) {
    const u = publicUserFields(user);
    return {
        ...u,
        isTeacher: userIsTeacher(user),
        isAdmin: user.role === 'admin',
        isSubAdmin: user.role === 'sub_admin',
        canAccessAdmin: canAccessAdminPanel(user)
    };
}

// FIX: Define apiKey here (at the top level) so all functions can see it
const apiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(apiKey);

const app = express();
const PORT = process.env.PORT || 3001;

// 3. MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// 4. ROUTES
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/main.html'));
});

app.post('/api/auth/signup', async (req, res) => {
    const { email, password, confirmPassword, name } = req.body;

    if (!email || !password || !confirmPassword || !name) {
        return res.status(400).json({ error: 'Name, email, password, and confirm password are required.' });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match.' });
    }

    try {
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ error: 'A user with that email already exists.' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({
            name: name,
            email: email,
            password: hashedPassword
        });

        await newUser.save();
        await applyEnvRoles(newUser);
        return res.status(201).json({ message: 'Signup successful', user: authPayload(newUser) });
    } catch (err) {
        console.error("Signup error:", err);
        return res.status(500).json({ error: 'Failed to complete signup due to server error.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        if (userMustCompleteInvite(user)) {
            return res.status(403).json({
                error: 'Your account is not active yet. Open the invitation link in your email to set your password.'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        await applyEnvRoles(user);
        return res.json({ message: 'Login successful', user: authPayload(user) });
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ error: 'Failed to complete login due to server error.' });
    }
});

// Google Authentication Endpoint
app.post('/api/auth/google', async (req, res) => {
    const { credential } = req.body;

    if (!credential) {
        return res.status(400).json({ error: 'Google credential token is required.' });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
        return res.status(500).json({ error: 'Google OAuth Client ID is not configured on the server.' });
    }

    try {
        // Verify Google JWT token cryptographically on backend
        const ticket = await oauthClient.verifyIdToken({
            idToken: credential,
            audience: clientId,
        });
        const payload = ticket.getPayload();
        const { email, name, picture } = payload;

        if (!email) {
            return res.status(400).json({ error: 'Email details not resolved from Google token.' });
        }

        let user = await User.findOne({ email: email.toLowerCase() });
        let isNew = false;

        if (!user) {
            isNew = true;
            // Generate a secure random password for database validation requirements
            const randomPassword = Math.random().toString(36) + Math.random().toString(36);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);

            user = new User({
                name: name || email.split('@')[0],
                email: email,
                password: hashedPassword
            });
            await user.save();
        }

        await applyEnvRoles(user);

        if (userMustCompleteInvite(user)) {
            return res.status(403).json({
                error: 'Your account is not active yet. Use the invitation link in your email to set your password.'
            });
        }

        return res.json({
            message: isNew ? 'Google signup successful' : 'Google login successful',
            user: { ...authPayload(user), picture }
        });
    } catch (err) {
        console.error("Google cryptographic verification error:", err);
        return res.status(401).json({ error: 'Google authentication failed: Invalid or expired credential token.' });
    }
});

// Retrieve Google Client ID dynamically
app.get('/api/auth/google/client-id', (req, res) => {
    return res.json({ clientId: process.env.GOOGLE_CLIENT_ID || '' });
});



// Save user progress
app.post('/api/progress', async (req, res) => {
    const { email, subjectProgress, timeStudied, pendingTasksCount, overallProgress, dictionaryHistory, studyStreak, lastStudyDate } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'User email is required to save progress.' });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        let progress = await UserProgress.findOne({ userId: user._id });
        if (!progress) {
            progress = new UserProgress({ userId: user._id });
        }

        if (subjectProgress !== undefined) progress.subjectProgress = subjectProgress;
        if (timeStudied !== undefined) progress.timeStudied = timeStudied;
        if (pendingTasksCount !== undefined) progress.pendingTasksCount = pendingTasksCount;
        if (overallProgress !== undefined) progress.overallProgress = overallProgress;
        if (dictionaryHistory !== undefined) progress.dictionaryHistory = dictionaryHistory;
        if (studyStreak !== undefined) progress.studyStreak = studyStreak;
        if (lastStudyDate !== undefined) progress.lastStudyDate = lastStudyDate;

        await progress.save();
        return res.json({ message: 'Progress saved successfully.', progress });
    } catch (err) {
        console.error("Save progress error:", err);
        return res.status(500).json({ error: 'Failed to save progress due to server error.' });
    }
});

// Get user progress
app.get('/api/progress', async (req, res) => {
    const { email } = req.query;

    if (!email) {
        return res.status(400).json({ error: 'User email is required.' });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const progress = await UserProgress.findOne({ userId: user._id });
        return res.json(progress || {
            subjectProgress: {},
            timeStudied: 0,
            pendingTasksCount: 0,
            overallProgress: 0
        });
    } catch (err) {
        console.error("Get progress error:", err);
        return res.status(500).json({ error: 'Failed to retrieve progress due to server error.' });
    }
});

// --- Curriculum (students read; teachers write) ---

app.get('/api/curriculum', async (req, res) => {
    const { email } = req.query;
    try {
        let doc = await Curriculum.findOne({ key: 'main' });
        if (!doc) {
            doc = await ensureCurriculumSeeded();
        }

        const curriculum = doc.data;
        let assignedSubjects;
        let editableSubjects;
        if (email) {
            const resolved = await resolveUserByEmail(email);
            assignedSubjects = resolved.assignedSubjects;
            if (resolved.user && userIsTeacher(resolved.user) && !canAccessAdminPanel(resolved.user)) {
                editableSubjects = getAssignedSubjects(resolved.user);
            }
        }

        return res.json({
            curriculum,
            updatedAt: doc.updatedAt,
            updatedBy: doc.updatedBy || null,
            assignedSubjects,
            editableSubjects
        });
    } catch (err) {
        console.error('Get curriculum error:', err);
        return res.status(500).json({ error: 'Failed to load curriculum.' });
    }
});

app.put('/api/curriculum', async (req, res) => {
    const { email, curriculum } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'Teacher email is required.' });
    }
    if (!curriculum || typeof curriculum !== 'object') {
        return res.status(400).json({ error: 'Curriculum object is required.' });
    }

    const validation = validateCurriculum(curriculum);
    if (!validation.ok) {
        return res.status(400).json({ error: validation.error });
    }

    try {
        const resolved = await resolveUserByEmail(email);
        if (!resolved.user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        const { user } = resolved;
        const canEdit = userIsTeacher(user) || canAccessAdminPanel(user);
        if (!canEdit) {
            return res.status(403).json({ error: 'Only teachers or admins can update curriculum.' });
        }

        if (userIsTeacher(user) && !canAccessAdminPanel(user)) {
            const allowed = getAssignedSubjects(user);
            if (!allowed.length) {
                return res.status(403).json({ error: 'No subjects assigned to your account. Contact the main admin.' });
            }
        }

        let doc = await Curriculum.findOne({ key: 'main' });
        if (!doc) {
            doc = new Curriculum({ key: 'main' });
            doc.data = {};
        }

        if (userIsTeacher(user) && !canAccessAdminPanel(user)) {
            const partial = pickEditableCurriculum(user, curriculum);
            if (!Object.keys(partial).length) {
                return res.status(403).json({ error: 'No changes in subjects you are allowed to edit.' });
            }
            doc.data = mergeTeacherCurriculum(doc.data, partial, user);
        } else {
            doc.data = curriculum;
        }

        doc.updatedBy = email.toLowerCase();
        await doc.save();

        const responseCurriculum = doc.data;

        return res.json({
            message: 'Curriculum saved.',
            updatedAt: doc.updatedAt,
            curriculum: responseCurriculum
        });
    } catch (err) {
        console.error('Save curriculum error:', err);
        return res.status(500).json({ error: 'Failed to save curriculum.' });
    }
});

app.post('/api/curriculum/reset', async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: 'Teacher email is required.' });
    }

    try {
        const resolved = await resolveUserByEmail(email);
        if (!resolved.user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        const { user } = resolved;
        if (!userIsTeacher(user) && !canAccessAdminPanel(user)) {
            return res.status(403).json({ error: 'Only teachers or admins can reset curriculum.' });
        }

        const { getDefaultCurriculum } = await import('./lib/curriculumSeed.js');
        const defaults = getDefaultCurriculum();
        let doc = await Curriculum.findOne({ key: 'main' });
        if (!doc) {
            doc = new Curriculum({ key: 'main', data: {} });
        }

        if (canAccessAdminPanel(user)) {
            doc.data = defaults;
        } else {
            for (const subject of getAssignedSubjects(user)) {
                if (defaults[subject]) doc.data[subject] = defaults[subject];
            }
        }

        doc.updatedBy = email.toLowerCase();
        await doc.save();

        const responseCurriculum = filterCurriculumForUser(user, doc.data);
        return res.json({ message: 'Curriculum reset to defaults.', curriculum: responseCurriculum });
    } catch (err) {
        console.error('Reset curriculum error:', err);
        return res.status(500).json({ error: 'Failed to reset curriculum.' });
    }
});

app.get('/api/me', async (req, res) => {
    const { email } = req.query;
    if (!email) {
        return res.status(400).json({ error: 'Email is required.' });
    }
    try {
        const resolved = await resolveUserByEmail(email);
        if (!resolved.user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        return res.json({
            name: resolved.user.name,
            email: resolved.user.email,
            role: resolved.user.role,
            isTeacher: resolved.isTeacher,
            isAdmin: resolved.isAdmin,
            isSubAdmin: resolved.isSubAdmin,
            canAccessAdmin: resolved.canAccessAdmin,
            assignedSubjects: resolved.assignedSubjects,
            invitePending: Boolean(resolved.user.invitePending)
        });
    } catch (err) {
        console.error('Get me error:', err);
        return res.status(500).json({ error: 'Failed to fetch user profile.' });
    }
});

/** Legacy route — requires admin; prefer /api/admin/users */
app.get('/api/users', async (req, res) => {
    const { email } = req.query;
    if (!email) {
        return res.status(400).json({ error: 'Admin email required.' });
    }
    const resolved = await resolveUserByEmail(email);
    if (!resolved.user || !canAccessAdminPanel(resolved.user)) {
        return res.status(403).json({ error: 'Admin access required.' });
    }
    try {
        const usersList = await User.find({}).sort({ createdAt: -1 }).lean();
        const usersWithProgress = await Promise.all(usersList.map(async (u) => {
            const prog = await UserProgress.findOne({ userId: u._id }).lean();
            return {
                _id: u._id,
                name: u.name,
                email: u.email,
                role: u.role,
                assignedSubjects: u.assignedSubjects || [],
                createdAt: u.createdAt,
                progress: prog ? {
                    overallProgress: prog.overallProgress,
                    timeStudied: prog.timeStudied,
                    pendingTasksCount: prog.pendingTasksCount,
                    subjectProgress: prog.subjectProgress
                } : {
                    overallProgress: 0,
                    timeStudied: 0,
                    pendingTasksCount: 0,
                    subjectProgress: {}
                }
            };
        }));
        return res.json(usersWithProgress);
    } catch (err) {
        console.error('Fetch users error:', err);
        return res.status(500).json({ error: 'Failed to fetch users due to server error.' });
    }
});

app.get('/api/invite/:token', async (req, res) => {
    try {
        const teacherResult = await getInviteByToken(req.params.token);
        if (!teacherResult.error) {
            return res.json({ ...teacherResult.invite, inviteType: 'teacher' });
        }

        const adminResult = await getAdminInviteByToken(req.params.token);
        if (!adminResult.error) {
            return res.json({ ...adminResult.invite, inviteType: 'sub_admin' });
        }

        return res.status(teacherResult.status || 404).json({ error: teacherResult.error });
    } catch (err) {
        console.error('Get invite error:', err);
        return res.status(500).json({ error: 'Failed to load invitation.' });
    }
});

app.post('/api/invite/:token/accept', async (req, res) => {
    const { password, confirmPassword } = req.body;
    if (!password || !confirmPassword) {
        return res.status(400).json({ error: 'Password and confirmation are required.' });
    }
    if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match.' });
    }
    try {
        const token = req.params.token;
        let user;

        const teacherLookup = await getInviteByToken(token);
        if (!teacherLookup.error) {
            user = await acceptTeacherInvite(token, password);
        } else {
            const adminLookup = await getAdminInviteByToken(token);
            if (adminLookup.error) {
                return res.status(adminLookup.status || 404).json({ error: adminLookup.error });
            }
            user = await acceptAdminInvite(token, password);
        }

        await applyEnvRoles(user);
        return res.json({
            message: 'Account activated. You can now sign in.',
            user: authPayload(user)
        });
    } catch (err) {
        console.error('Accept invite error:', err);
        return res.status(err.status || 500).json({ error: err.message || 'Failed to activate account.' });
    }
});

app.use('/api/admin', adminRouter);

// 5. CHAT ENDPOINT
app.post("/chat", async (req, res) => {
    const { message, email, sessionId } = req.body;
    if (!message) {
        return res.status(400).json({ error: "Message is required" });
    }

    // Check if key exists
    if (!apiKey) {
        console.error("ERROR: GEMINI_API_KEY is missing from .env");
        return res.status(500).json({ error: "API Key not configured on server." });
    }

    try {
        let chatSession = null;
        let userId = null;

        // If email is provided, associate the chat with the user in DB
        if (email) {
            const user = await User.findOne({ email: email.toLowerCase() });
            if (user) {
                userId = user._id;
                if (sessionId) {
                    chatSession = await ChatSession.findOne({ _id: sessionId, userId });
                }

                if (!chatSession) {
                    // Create new session with a short title from message
                    const title = message.length > 30 ? message.substring(0, 30) + "..." : message;
                    chatSession = new ChatSession({
                        userId,
                        title,
                        messages: []
                    });
                }
            }
        }

        // Add user message to session
        if (chatSession) {
            chatSession.messages.push({
                sender: 'user',
                text: message
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(message);
        const response = await result.response;
        const text = response.text();

        // Add bot reply to session and save
        if (chatSession) {
            chatSession.messages.push({
                sender: 'bot',
                text: text
            });
            await chatSession.save();
        }

        res.json({
            reply: text,
            sessionId: chatSession ? chatSession._id : null
        });
    } catch (err) {
        console.error("Server Catch Error:", err.message);
        console.error("Full error:", err);
        res.status(500).json({ error: "Failed to connect to AI server." });
    }
});

// GET all chat sessions for a user
app.get('/api/chat/sessions', async (req, res) => {
    const { email } = req.query;
    if (!email) {
        return res.status(400).json({ error: "Email is required" });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const sessions = await ChatSession.find({ userId: user._id })
            .select('_id title updatedAt')
            .sort({ updatedAt: -1 });

        res.json(sessions);
    } catch (err) {
        console.error("Get chat sessions error:", err);
        res.status(500).json({ error: "Failed to get chat sessions due to server error." });
    }
});

// GET details of a specific chat session
app.get('/api/chat/sessions/:sessionId', async (req, res) => {
    const { sessionId } = req.params;
    const { email } = req.query;

    if (!email) {
        return res.status(400).json({ error: "Email is required" });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const session = await ChatSession.findOne({ _id: sessionId, userId: user._id });
        if (!session) {
            return res.status(404).json({ error: "Chat session not found" });
        }

        res.json(session);
    } catch (err) {
        console.error("Get chat session error:", err);
        res.status(500).json({ error: "Failed to get chat session due to server error." });
    }
});

// DELETE a specific chat session
app.delete('/api/chat/sessions/:sessionId', async (req, res) => {
    const { sessionId } = req.params;
    const { email } = req.query;

    if (!email) {
        return res.status(400).json({ error: "Email is required" });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const result = await ChatSession.deleteOne({ _id: sessionId, userId: user._id });
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: "Chat session not found" });
        }

        res.json({ message: "Chat session deleted successfully" });
    } catch (err) {
        console.error("Delete chat session error:", err);
        res.status(500).json({ error: "Failed to delete chat session due to server error." });
    }
});

// 6. START SERVER (after MongoDB + curriculum seed)
async function startServer() {
    try {
        await mongoose.connect(mongoURI);
        console.log('💾 Connected to MongoDB successfully');
        await ensureCurriculumSeeded();
        await migrateMissingUserRoles();
    } catch (err) {
        console.error('❌ MongoDB connection error:', err.message);
        console.error('   Start MongoDB, then run: npm run seed');
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log('-------------------------------------------');
        console.log(`🚀 Server running at http://localhost:${PORT}`);
        console.log(`🔐 Admin console: http://localhost:${PORT}/admin.html`);
        console.log(`📂 Serving files from: ${path.join(__dirname, '../frontend')}`);
        console.log(`🔑 API Key Loaded: ${apiKey ? 'YES' : 'NO'}`);
        console.log('-------------------------------------------');
    });
}

startServer();