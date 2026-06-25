/**
 * Subject progress matches frontend main.js: per-subject map of unit index → { nav, quiz }.
 * Each unit is worth up to 100 points (20 nav + 80 quiz).
 */

function unitEntry(subjectData, index) {
    if (!subjectData) return { nav: 0, quiz: 0 };
    if (Array.isArray(subjectData)) {
        return subjectData[index] || { nav: 0, quiz: 0 };
    }
    return subjectData[index] ?? subjectData[String(index)] ?? { nav: 0, quiz: 0 };
}

/** Percent complete for one subject (0–100), same formula as main.js getSubjectProgressPercent. */
export function subjectProgressPercent(subjectData, unitCount) {
    if (!unitCount || unitCount < 1) return 0;

    let earned = 0;
    for (let i = 0; i < unitCount; i++) {
        const u = unitEntry(subjectData, i);
        earned += (u.nav || 0) + (u.quiz || 0);
    }

    return Math.round((earned / (unitCount * 100)) * 100);
}

/** Unit counts per subject from curriculum.data object. */
export function subjectUnitCounts(curriculumData) {
    if (!curriculumData || typeof curriculumData !== 'object') return {};
    const out = {};
    for (const [name, subject] of Object.entries(curriculumData)) {
        const n = subject?.units?.length;
        if (n) out[name] = n;
    }
    return out;
}

/**
 * Average percent per subject across students (each student weighted equally).
 * @param {Array<{ subjectProgress?: object }>} progressDocs
 * @param {Record<string, number>} unitCounts
 */
export function averageSubjectProgress(progressDocs, unitCounts) {
    const subjectNames = Object.keys(unitCounts);
    const averages = {};

    for (const subject of subjectNames) {
        const unitCount = unitCounts[subject];
        if (!progressDocs.length) {
            averages[subject] = 0;
            continue;
        }

        let total = 0;
        for (const prog of progressDocs) {
            const subProg = prog.subjectProgress?.[subject];
            total += subjectProgressPercent(subProg, unitCount);
        }

        averages[subject] = Math.round(total / progressDocs.length);
    }

    return averages;
}
