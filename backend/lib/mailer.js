import nodemailer from 'nodemailer';

function smtpConfigured() {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/**
 * Create a nodemailer transport, trying port 465 (SSL) then 587 (STARTTLS).
 * Adds a generous connection timeout to avoid hanging.
 */
function getTransport(port) {
    const secure = port === 465;
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },
        connectionTimeout: 10000,   // 10 s to connect
        greetingTimeout: 8000,      // 8 s for SMTP greeting
        socketTimeout: 15000,       // 15 s for socket idle
        tls: {
            rejectUnauthorized: false  // allow self-signed / corp proxies
        }
    });
}

/**
 * Try sending with 465 first; if the port is unreachable fall back to 587.
 */
async function trySendMail(mailOptions) {
    const ports = [465, 587];
    let lastErr;
    for (const port of ports) {
        try {
            const transport = getTransport(port);
            await transport.sendMail(mailOptions);
            return; // success
        } catch (err) {
            lastErr = err;
            console.warn(`[mailer] port ${port} failed: ${err.code || err.message}`);
        }
    }
    throw lastErr;
}

export function appBaseUrl() {
    const base = (process.env.APP_BASE_URL || `http://localhost:${process.env.PORT || 3001}`).trim();
    return base.replace(/\/$/, '');
}

/**
 * Send teacher invitation email. If SMTP is not configured, logs the link to the console.
 */
export async function sendTeacherInviteEmail({ to, name, inviteUrl, assignedSubjects }) {
    const subjects = assignedSubjects?.length ? assignedSubjects.join(', ') : '(none specified)';
    const from = process.env.SMTP_FROM || process.env.SMTP_USER || 'Focus Hub <noreply@focustudy.local>';

    const text = `Hello ${name},

You have been invited to join Focus Hub as a teacher.

Assigned subjects: ${subjects}

Set your password and activate your account here (link expires in 7 days):
${inviteUrl}

After setup, sign in at ${appBaseUrl()}/login.html — you will be taken to the Teacher portal.

— Focus Hub`;

    const html = `
<p>Hello <strong>${escapeHtml(name)}</strong>,</p>
<p>You have been invited to join <strong>Focus Hub</strong> as a teacher.</p>
<p><strong>Assigned subjects:</strong> ${escapeHtml(subjects)}</p>
<p><a href="${inviteUrl}">Set your password and activate your account</a></p>
<p style="color:#666;font-size:13px;">This link expires in 7 days. After setup, sign in at ${appBaseUrl()}/login.html</p>
`;

    if (!smtpConfigured()) {
        console.log('-------------------------------------------');
        console.log('📧 SMTP not configured — teacher invite link (dev):');
        console.log(`   To: ${to}`);
        console.log(`   ${inviteUrl}`);
        console.log('   Set SMTP_HOST, SMTP_USER, SMTP_PASS in backend/.env to send real email.');
        console.log('-------------------------------------------');
        return { sent: false, devLink: inviteUrl };
    }

    await trySendMail({
        from,
        to,
        subject: 'You are invited to teach on Focus Hub',
        text,
        html
    });

    return { sent: true };
}

/**
 * Send sub-admin invitation email. If SMTP is not configured, logs the link to the console.
 */
export async function sendAdminInviteEmail({ to, name, inviteUrl }) {
    const from = process.env.SMTP_FROM || process.env.SMTP_USER || 'Focus Hub <noreply@focustudy.local>';

    const text = `Hello ${name},

You have been invited to join Focus Hub as an administrator (sub-admin).

Set your password and activate your account here (link expires in 7 days):
${inviteUrl}

After setup, sign in at ${appBaseUrl()}/login.html — you will be taken to the Admin dashboard.

— Focus Hub`;

    const html = `
<p>Hello <strong>${escapeHtml(name)}</strong>,</p>
<p>You have been invited to join <strong>Focus Hub</strong> as an administrator.</p>
<p><a href="${inviteUrl}">Set your password and activate your account</a></p>
<p style="color:#666;font-size:13px;">This link expires in 7 days. After setup, sign in at ${appBaseUrl()}/login.html</p>
`;

    if (!smtpConfigured()) {
        console.log('-------------------------------------------');
        console.log('📧 SMTP not configured — admin invite link (dev):');
        console.log(`   To: ${to}`);
        console.log(`   ${inviteUrl}`);
        console.log('   Set SMTP_HOST, SMTP_USER, SMTP_PASS in backend/.env to send real email.');
        console.log('-------------------------------------------');
        return { sent: false, devLink: inviteUrl };
    }

    await trySendMail({
        from,
        to,
        subject: 'You are invited as an admin on Focus Hub',
        text,
        html
    });

    return { sent: true };
}

function escapeHtml(s) {
    return String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
