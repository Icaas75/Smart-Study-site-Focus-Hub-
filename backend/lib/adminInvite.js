import bcrypt from 'bcrypt';
import crypto from 'crypto';
import User from '../models/User.js';
import AdminInvite from '../models/AdminInvite.js';
import { ROLES, isMainAdminEmail } from './roles.js';
import { sendAdminInviteEmail, appBaseUrl } from './mailer.js';

const INVITE_DAYS = 7;

/**
 * Create or update a sub-admin account and send an invitation email.
 */
export async function inviteAdmin({ name, email, invitedByEmail }) {
    const normalizedEmail = email.toLowerCase().trim();

    if (!name?.trim()) {
        const err = new Error('Admin name is required.');
        err.status = 400;
        throw err;
    }
    if (!normalizedEmail) {
        const err = new Error('Admin email is required.');
        err.status = 400;
        throw err;
    }
    if (isMainAdminEmail(normalizedEmail)) {
        const err = new Error('This email is already a main admin and does not need an invitation.');
        err.status = 400;
        throw err;
    }

    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
        if (user.role === ROLES.ADMIN) {
            const err = new Error('This email belongs to a main admin account.');
            err.status = 400;
            throw err;
        }
        if (user.role === ROLES.TEACHER) {
            const err = new Error('This email belongs to a teacher account. Remove the teacher role first.');
            err.status = 400;
            throw err;
        }
        user.name = name.trim();
        user.role = ROLES.SUB_ADMIN;
        user.assignedSubjects = [];
        user.invitePending = true;
    } else {
        const randomPassword = crypto.randomBytes(32).toString('hex');
        const hashedPassword = await bcrypt.hash(randomPassword, 10);
        user = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: ROLES.SUB_ADMIN,
            assignedSubjects: [],
            invitePending: true
        });
    }

    await user.save();

    await AdminInvite.updateMany(
        { email: normalizedEmail, usedAt: null },
        { $set: { usedAt: new Date() } }
    );

    const token = AdminInvite.createToken();
    const expiresAt = new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000);

    await AdminInvite.create({
        token,
        email: normalizedEmail,
        name: user.name,
        invitedBy: invitedByEmail?.toLowerCase(),
        expiresAt
    });

    const inviteUrl = `${appBaseUrl()}/accept-invite.html?token=${token}`;

    // Try to send email — gracefully fall back if SMTP fails
    let emailSent = false;
    let emailError = null;
    try {
        const mailResult = await sendAdminInviteEmail({
            to: normalizedEmail,
            name: user.name,
            inviteUrl
        });
        emailSent = mailResult.sent;
    } catch (err) {
        emailError = err.message || String(err);
        console.warn('⚠️  Admin invite email failed (SMTP error):', emailError);
        console.log('-------------------------------------------');
        console.log('📋 Admin invite link (share manually):');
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

export async function getAdminInviteByToken(token) {
    if (!token) return { error: 'Invalid invitation link.', status: 400 };
    const invite = await AdminInvite.findOne({ token }).lean();
    if (!invite) return { error: 'Invitation not found or already used.', status: 404 };
    if (invite.usedAt) return { error: 'This invitation has already been used.', status: 410 };
    if (invite.expiresAt < new Date()) {
        return { error: 'This invitation has expired. Ask your admin to send a new one.', status: 410 };
    }

    return {
        invite: {
            name: invite.name,
            email: invite.email,
            expiresAt: invite.expiresAt
        }
    };
}

export async function acceptAdminInvite(token, password) {
    if (!password || password.length < 6) {
        const err = new Error('Password must be at least 6 characters.');
        err.status = 400;
        throw err;
    }

    const lookup = await getAdminInviteByToken(token);
    if (lookup.error) {
        const err = new Error(lookup.error);
        err.status = lookup.status;
        throw err;
    }

    const invite = await AdminInvite.findOne({ token });
    const user = await User.findOne({ email: invite.email });
    if (!user) {
        const err = new Error('User account not found.');
        err.status = 404;
        throw err;
    }

    user.password = await bcrypt.hash(password, 10);
    user.role = ROLES.SUB_ADMIN;
    user.invitePending = false;
    user.name = invite.name || user.name;
    await user.save();

    invite.usedAt = new Date();
    await invite.save();

    return user;
}
