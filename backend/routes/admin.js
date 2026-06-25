import express from 'express';
import User from '../models/User.js';
import UserProgress from '../models/UserProgress.js';
import {
    resolveUserByEmail,
    canAccessAdminPanel,
    canManageAllRoles,
    ROLES,
    publicUserFields
} from '../lib/roles.js';
import { legacyStudentQuery } from '../lib/migrateUserRoles.js';
import { getPlatformStatistics } from '../lib/adminStats.js';
import { inviteTeacher } from '../lib/teacherInvite.js';
import { inviteAdmin } from '../lib/adminInvite.js';
import Curriculum from '../models/Curriculum.js';

const router = express.Router();

async function requireAdmin(req, res, next) {
    const email = req.query.email || req.body?.email;
    if (!email) {
        return res.status(400).json({ error: 'Admin email is required.' });
    }
    const resolved = await resolveUserByEmail(email);
    if (!resolved.user) {
        return res.status(404).json({ error: 'User not found.' });
    }
    if (!canAccessAdminPanel(resolved.user)) {
        return res.status(403).json({ error: 'Admin access required.' });
    }
    req.adminUser = resolved.user;
    req.canManageAllRoles = canManageAllRoles(resolved.user);
    next();
}

router.get('/stats', requireAdmin, async (req, res) => {
    try {
        const stats = await getPlatformStatistics();
        return res.json(stats);
    } catch (err) {
        console.error('Admin stats error:', err);
        return res.status(500).json({ error: 'Failed to load statistics.' });
    }
});

async function usersWithProgress(roleFilter) {
    let query = {};
    if (roleFilter === ROLES.STUDENT) {
        query = legacyStudentQuery();
    } else if (roleFilter) {
        query = { role: roleFilter };
    }
    const usersList = await User.find(query).sort({ createdAt: -1 }).lean();

    return Promise.all(usersList.map(async (u) => {
        const prog = await UserProgress.findOne({ userId: u._id }).lean();
        return {
            _id: u._id,
            name: u.name,
            email: u.email,
            role: u.role,
            assignedSubjects: u.assignedSubjects || [],
            invitePending: Boolean(u.invitePending),
            createdAt: u.createdAt,
            progress: prog ? {
                overallProgress: prog.overallProgress,
                timeStudied: prog.timeStudied,
                pendingTasksCount: prog.pendingTasksCount,
                subjectProgress: prog.subjectProgress,
                studyStreak: prog.studyStreak ?? 0
            } : {
                overallProgress: 0,
                timeStudied: 0,
                pendingTasksCount: 0,
                subjectProgress: {},
                studyStreak: 0
            }
        };
    }));
}

router.get('/users', requireAdmin, async (req, res) => {
    const { role } = req.query;
    const allowed = [ROLES.STUDENT, ROLES.TEACHER, ROLES.SUB_ADMIN, ROLES.ADMIN];
    if (role && !allowed.includes(role)) {
        return res.status(400).json({ error: 'Invalid role filter.' });
    }
    try {
        const users = await usersWithProgress(role || null);
        return res.json(users);
    } catch (err) {
        console.error('Admin users error:', err);
        return res.status(500).json({ error: 'Failed to fetch users.' });
    }
});

router.get('/curriculum-subjects', requireAdmin, async (req, res) => {
    try {
        const doc = await Curriculum.findOne({ key: 'main' }).lean();
        const names = doc?.data ? Object.keys(doc.data) : [];
        return res.json({ subjects: names });
    } catch (err) {
        console.error('Curriculum subjects error:', err);
        return res.status(500).json({ error: 'Failed to load subject list.' });
    }
});

router.post('/teachers/invite', requireAdmin, async (req, res) => {
    const { name, teacherEmail, assignedSubjects } = req.body;

    if (!req.canManageAllRoles) {
        return res.status(403).json({ error: 'Only the main admin can invite teachers.' });
    }

    try {
        const result = await inviteTeacher({
            name,
            email: teacherEmail,
            assignedSubjects,
            invitedByEmail: req.adminUser.email
        });

        const message = result.emailSent
            ? `Invitation email sent to ${result.email}.`
            : result.emailError
                ? `Invite created for ${result.email} — email delivery failed (SMTP error). Copy the setup link below and share it manually.`
                : `Teacher invited. SMTP is not configured — copy the setup link below.`;

        return res.status(201).json({
            message,
            email: result.email,
            inviteUrl: result.inviteUrl,   // always present
            emailSent: result.emailSent
        });
    } catch (err) {
        console.error('Teacher invite error:', err);
        return res.status(err.status || 500).json({ error: err.message || 'Failed to send invitation.' });
    }
});

router.post('/admins/invite', requireAdmin, async (req, res) => {
    const { name, adminEmail } = req.body;

    if (!req.canManageAllRoles) {
        return res.status(403).json({ error: 'Only the main admin can invite administrators.' });
    }

    try {
        const result = await inviteAdmin({
            name,
            email: adminEmail,
            invitedByEmail: req.adminUser.email
        });

        const message = result.emailSent
            ? `Invitation email sent to ${result.email}.`
            : result.emailError
                ? `Invite created for ${result.email} — email delivery failed (SMTP error). Copy the setup link below and share it manually.`
                : `Admin invited. SMTP is not configured — copy the setup link below.`;

        return res.status(201).json({
            message,
            email: result.email,
            inviteUrl: result.inviteUrl,   // always present
            emailSent: result.emailSent
        });
    } catch (err) {
        console.error('Admin invite error:', err);
        return res.status(err.status || 500).json({ error: err.message || 'Failed to send invitation.' });
    }
});

router.patch('/users/:id', requireAdmin, async (req, res) => {
    const { role, assignedSubjects } = req.body;

    try {
        const target = await User.findById(req.params.id);
        if (!target) {
            return res.status(404).json({ error: 'User not found.' });
        }

        if (role !== undefined) {
            if (!req.canManageAllRoles && (role === ROLES.ADMIN || role === ROLES.SUB_ADMIN)) {
                return res.status(403).json({ error: 'Only the main admin can assign admin roles.' });
            }
            const allowed = [ROLES.STUDENT, ROLES.TEACHER, ROLES.SUB_ADMIN, ROLES.ADMIN];
            if (!allowed.includes(role)) {
                return res.status(400).json({ error: 'Invalid role.' });
            }
            if (target.email === req.adminUser.email && role !== ROLES.ADMIN) {
                return res.status(400).json({ error: 'You cannot demote your own admin account.' });
            }
            target.role = role;
        }

        if (assignedSubjects !== undefined) {
            if (!req.canManageAllRoles && target.role !== ROLES.TEACHER) {
                return res.status(403).json({ error: 'Only main admin can assign subjects to non-teachers.' });
            }
            target.assignedSubjects = Array.isArray(assignedSubjects)
                ? assignedSubjects.map((s) => String(s).trim()).filter(Boolean)
                : [];
        }

        await target.save();
        return res.json({ message: 'User updated.', user: publicUserFields(target) });
    } catch (err) {
        console.error('Admin patch user error:', err);
        return res.status(500).json({ error: 'Failed to update user.' });
    }
});

export default router;
