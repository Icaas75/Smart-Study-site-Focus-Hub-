/** Role resolution, env lists, and subject-level teacher permissions */

export const ROLES = {
    STUDENT: 'student',
    TEACHER: 'teacher',
    SUB_ADMIN: 'sub_admin',
    ADMIN: 'admin'
};

export function parseEmailList(envKey) {
    const raw = process.env[envKey] || '';
    return raw.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
}

export function parseMainAdminEmails() {
    return parseEmailList('MAIN_ADMIN_EMAILS');
}

export function parseSubAdminEmails() {
    return parseEmailList('SUB_ADMIN_EMAILS');
}

export function parseTeacherEmails() {
    return parseEmailList('TEACHER_EMAILS');
}

export function isMainAdminEmail(email) {
    return parseMainAdminEmails().includes(email?.toLowerCase());
}

export function isSubAdminEmail(email) {
    return parseSubAdminEmails().includes(email?.toLowerCase());
}

export function isListedTeacherEmail(email) {
    return parseTeacherEmails().includes(email?.toLowerCase());
}

export function userIsAdmin(user) {
    return user?.role === ROLES.ADMIN;
}

export function userIsSubAdmin(user) {
    return user?.role === ROLES.SUB_ADMIN;
}

export function userIsTeacher(user) {
    return user?.role === ROLES.TEACHER;
}

export function userIsStudent(user) {
    return !user || user.role === ROLES.STUDENT;
}

/** Admin panel access: main admin + sub-admins */
export function canAccessAdminPanel(user) {
    return userIsAdmin(user) || userIsSubAdmin(user);
}

/** Full user management (promote teachers, sub-admins) — main admin only */
export function canManageAllRoles(user) {
    return userIsAdmin(user);
}

export function getAssignedSubjects(user) {
    if (!user?.assignedSubjects?.length) return [];
    return user.assignedSubjects.filter(Boolean);
}

/**
 * Apply env-based role promotion on login/signup.
 * Priority: main admin > sub_admin > teacher (if listed).
 */
export async function applyEnvRoles(user) {
    if (!user) return user;
    const email = user.email.toLowerCase();

    if (isMainAdminEmail(email)) {
        if (user.role !== ROLES.ADMIN) {
            user.role = ROLES.ADMIN;
            await user.save();
        }
        return user;
    }

    if (isSubAdminEmail(email) && user.role !== ROLES.ADMIN) {
        if (user.role !== ROLES.SUB_ADMIN) {
            user.role = ROLES.SUB_ADMIN;
            await user.save();
        }
        return user;
    }

    const unsetOrStudent = !user.role || user.role === ROLES.STUDENT;
    if (isListedTeacherEmail(email) && unsetOrStudent) {
        user.role = ROLES.TEACHER;
        await user.save();
    }

    return user;
}

export async function resolveUserByEmail(email) {
    const User = (await import('../models/User.js')).default;
    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return { user: null };
    user = await applyEnvRoles(user);
    return {
        user,
        isAdmin: userIsAdmin(user),
        isSubAdmin: userIsSubAdmin(user),
        isTeacher: userIsTeacher(user),
        isStudent: userIsStudent(user),
        canAccessAdmin: canAccessAdminPanel(user),
        assignedSubjects: getAssignedSubjects(user)
    };
}

/** Teachers may only edit subjects assigned to them; admins/sub-admins edit all */
export function canEditSubject(user, subjectName) {
    if (!user || !subjectName) return false;
    if (canAccessAdminPanel(user) || userIsAdmin(user)) return true;
    if (!userIsTeacher(user)) return false;
    const subjects = getAssignedSubjects(user);
    if (!subjects.length) return false;
    return subjects.includes(subjectName);
}

/** Teachers see the full curriculum; editing is restricted per subject via canEditSubject. */
export function filterCurriculumForUser(user, curriculum) {
    if (!curriculum || typeof curriculum !== 'object') return {};
    return curriculum;
}

/** Extract only subjects a teacher is allowed to change (for save merge). */
export function pickEditableCurriculum(user, curriculum) {
    if (!curriculum || typeof curriculum !== 'object') return {};
    const out = {};
    for (const [name, data] of Object.entries(curriculum)) {
        if (canEditSubject(user, name)) out[name] = data;
    }
    return out;
}

/**
 * Merge teacher partial curriculum into full document (only allowed subjects).
 */
export function mergeTeacherCurriculum(fullData, partialData, user) {
    const merged = JSON.parse(JSON.stringify(fullData || {}));
    if (!partialData || typeof partialData !== 'object') return merged;

    for (const [subject, data] of Object.entries(partialData)) {
        if (canEditSubject(user, subject)) {
            merged[subject] = data;
        }
    }
    return merged;
}

export function publicUserFields(user) {
    if (!user) return null;
    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedSubjects: getAssignedSubjects(user),
        invitePending: Boolean(user.invitePending),
        createdAt: user.createdAt
    };
}
