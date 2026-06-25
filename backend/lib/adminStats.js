import User from '../models/User.js';
import UserProgress from '../models/UserProgress.js';
import Curriculum from '../models/Curriculum.js';
import { ROLES } from './roles.js';
import { legacyStudentQuery } from './migrateUserRoles.js';
import { averageSubjectProgress, subjectUnitCounts } from './progressCalc.js';

const FALLBACK_SUBJECTS = ['Chemistry', 'Biology', 'Physics', 'Maths', 'English'];

export async function getPlatformStatistics() {
    const studentQuery = legacyStudentQuery();
    const [studentCount, teacherCount, subAdminCount, adminCount, totalUsers] = await Promise.all([
        User.countDocuments(studentQuery),
        User.countDocuments({ role: ROLES.TEACHER }),
        User.countDocuments({ role: ROLES.SUB_ADMIN }),
        User.countDocuments({ role: ROLES.ADMIN }),
        User.countDocuments()
    ]);

    const students = await User.find(studentQuery).select('_id').lean();
    const studentIds = students.map((s) => s._id);

    const progressDocs = studentIds.length
        ? await UserProgress.find({ userId: { $in: studentIds } }).lean()
        : [];

    const curriculum = await Curriculum.findOne({ key: 'main' }).lean();
    let unitCounts = subjectUnitCounts(curriculum?.data);

    if (!Object.keys(unitCounts).length) {
        unitCounts = Object.fromEntries(FALLBACK_SUBJECTS.map((s) => [s, 1]));
    }

    const subjectAverages = averageSubjectProgress(progressDocs, unitCounts);

    return {
        studentCount,
        teacherCount,
        subAdminCount,
        adminCount,
        totalUsers,
        subjectAverages,
        unitCounts
    };
}
