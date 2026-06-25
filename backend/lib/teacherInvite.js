import bcrypt from 'bcrypt';
import crypto from 'crypto';
import User from '../models/User.js';
import TeacherInvite from '../models/TeacherInvite.js';
import Curriculum from '../models/Curriculum.js';
import { ROLES } from './roles.js';
import { sendTeacherInviteEmail, appBaseUrl } from './mailer.js';

const INVITE_DAYS = 7;

export function normalizeSubjects(list) {
    if (!Array.isArray(list)) return [];
    return [...new Set(list.map((s) => String(s).trim()).filter(Boolean))];
}

async function validateSubjectsAgainstCurriculum(subjects) {
    const doc = await Curriculum.findOne({ key: 'main' }).lean();
    const names = doc?.data ? Object.keys(doc.data) : [];
    if (!names.length) return subjects;
    const invalid = subjects.filter((s) => !names.includes(s));
    if (invalid.length) {
        const err = new Error(`Unknown subject(s): ${invalid.join(', ')}. Valid: ${names.join(', ')}`);
        err.status = 400;
        throw err;
    }
    return subjects;
}

/**
 * Create or update a teacher account and send an invitation email.
 */
export async function inviteTeacher({ name, email, assignedSubjects, invitedByEmail }) {
    const normalizedEmail = email.toLowerCase().trim();
    const subjects = await validateSubjectsAgainstCurriculum(normalizeSubjects(assignedSubjects));

    if (!name?.trim()) {
        const err = new Error('Teacher name is required.');
        err.status = 400;
        throw err;
    }
    if (!normalizedEmail) {
        const err = new Error('Teacher email is required.');
        err.status = 400;
        throw err;
    }
    if (!subjects.length) {
        const err = new Error('Assign at least one subject.');
        err.status = 400;
        throw err;
    }

    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
        if (user.role === ROLES.ADMIN || user.role === ROLES.SUB_ADMIN) {
            const err = new Error('This email belongs to an admin account and cannot be invited as a teacher.');
            err.status = 400;
            throw err;
        }
        user.name = name.trim();
        user.role = ROLES.TEACHER;
        user.assignedSubjects = subjects;
        user.invitePending = true;
    } else {
        const randomPassword = crypto.randomBytes(32).toString('hex');
        const hashedPassword = await bcrypt.hash(randomPassword, 10);
        user = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: ROLES.TEACHER,
            assignedSubjects: subjects,
            invitePending: true
        });
    }

    await user.save();

    await TeacherInvite.updateMany(
        { email: normalizedEmail, usedAt: null },
        { $set: { usedAt: new Date() } }
    );

    const token = TeacherInvite.createToken();
    const expiresAt = new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000);

    const invite = await TeacherInvite.create({
        token,
        email: normalizedEmail,
        name: user.name,
        assignedSubjects: subjects,
        invitedBy: invitedByEmail?.toLowerCase(),
        expiresAt
    });

    const inviteUrl = `${appBaseUrl()}/accept-invite.html?token=${token}`;

    // Try to send email — gracefully fall back if SMTP fails
    let emailSent = false;
    let emailError = null;
    try {
        const mailResult = await sendTeacherInviteEmail({
            to: normalizedEmail,
            name: user.name,
            inviteUrl,
            assignedSubjects: subjects
        });
        emailSent = mailResult.sent;
    } catch (err) {
        emailError = err.message || String(err);
        console.warn('⚠️  Teacher invite email failed (SMTP error):', emailError);
        console.log('-------------------------------------------');
        console.log('📋 Teacher invite link (share manually):');
        console.log(`   To: ${normalizedEmail}`);
        console.log(`   ${inviteUrl}`);
        console.log('-------------------------------------------');
    }

    return {
        userId: user._id,
        email: user.email,
        inviteUrl,          // always returned so admin can share it manually
        emailSent,
        emailError
    };
}

export async function getInviteByToken(token) {
    if (!token) return { error: 'Invalid invitation link.', status: 400 };
    const invite = await TeacherInvite.findOne({ token }).lean();
    if (!invite) return { error: 'Invitation not found or already used.', status: 404 };
    if (invite.usedAt) return { error: 'This invitation has already been used.', status: 410 };
    if (invite.expiresAt < new Date()) return { error: 'This invitation has expired. Ask your admin to send a new one.', status: 410 };

    return {
        invite: {
            name: invite.name,
            email: invite.email,
            assignedSubjects: invite.assignedSubjects || [],
            expiresAt: invite.expiresAt
        }
    };
}

export async function acceptTeacherInvite(token, password) {
    if (!password || password.length < 6) {
        const err = new Error('Password must be at least 6 characters.');
        err.status = 400;
        throw err;
    }

    const lookup = await getInviteByToken(token);
    if (lookup.error) {
        const err = new Error(lookup.error);
        err.status = lookup.status;
        throw err;
    }

    const invite = await TeacherInvite.findOne({ token });
    const user = await User.findOne({ email: invite.email });
    if (!user) {
        const err = new Error('User account not found.');
        err.status = 404;
        throw err;
    }

    user.password = await bcrypt.hash(password, 10);
    user.role = ROLES.TEACHER;
    user.assignedSubjects = invite.assignedSubjects || [];
    user.invitePending = false;
    user.name = invite.name || user.name;
    await user.save();

    invite.usedAt = new Date();
    await invite.save();

    return user;
}

export function userMustCompleteInvite(user) {
    return Boolean(user?.invitePending);
}
