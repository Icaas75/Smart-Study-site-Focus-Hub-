import User from '../models/User.js';
import { applyEnvRoles, ROLES } from './roles.js';

/** Users created before the role field existed have no role in MongoDB. */
export function legacyStudentQuery() {
    return {
        $or: [
            { role: ROLES.STUDENT },
            { role: { $exists: false } },
            { role: null },
            { role: '' }
        ]
    };
}

/**
 * Backfill missing roles and re-apply env-based promotions (MAIN_ADMIN_EMAILS, etc.).
 */
export async function migrateMissingUserRoles() {
    const missing = await User.updateMany(
        {
            $or: [
                { role: { $exists: false } },
                { role: null },
                { role: '' }
            ]
        },
        { $set: { role: ROLES.STUDENT } }
    );

    const users = await User.find().select('email role');
    for (const user of users) {
        await applyEnvRoles(user);
    }

    if (missing.modifiedCount > 0) {
        console.log(`👤 Migrated ${missing.modifiedCount} user(s) to default role "student"`);
    }

    return missing.modifiedCount;
}
