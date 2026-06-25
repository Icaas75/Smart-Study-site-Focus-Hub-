/**
 * Validates curriculum shape before saving to MongoDB.
 * { SubjectName: { units: [{ title, lessons: [...], quiz: [...] }] } }
 */

export function validateCurriculum(curriculum) {
    if (!curriculum || typeof curriculum !== 'object' || Array.isArray(curriculum)) {
        return { ok: false, error: 'Curriculum must be a non-null object.' };
    }

    for (const [subject, data] of Object.entries(curriculum)) {
        if (!subject || typeof subject !== 'string') {
            return { ok: false, error: 'Invalid subject name.' };
        }
        if (!data || typeof data !== 'object') {
            return { ok: false, error: `Subject "${subject}" must have a units array.` };
        }
        if (!Array.isArray(data.units)) {
            return { ok: false, error: `Subject "${subject}" is missing units array.` };
        }

        for (let u = 0; u < data.units.length; u++) {
            const unit = data.units[u];
            if (!unit || typeof unit !== 'object') {
                return { ok: false, error: `Unit ${u + 1} in "${subject}" is invalid.` };
            }
            if (!Array.isArray(unit.lessons)) {
                return { ok: false, error: `Unit "${unit.title || u + 1}" in "${subject}" needs a lessons array.` };
            }
            if (!Array.isArray(unit.quiz)) {
                return { ok: false, error: `Unit "${unit.title || u + 1}" in "${subject}" needs a quiz array.` };
            }

            for (let l = 0; l < unit.lessons.length; l++) {
                const lesson = unit.lessons[l];
                if (!lesson?.title || typeof lesson.title !== 'string') {
                    return { ok: false, error: `Lesson ${l + 1} in "${subject}" / "${unit.title}" needs a title.` };
                }
            }

            for (let q = 0; q < unit.quiz.length; q++) {
                const item = unit.quiz[q];
                if (!item?.q || !Array.isArray(item.options) || item.options.length < 2) {
                    return { ok: false, error: `Quiz item ${q + 1} in "${subject}" / "${unit.title}" needs a question and at least 2 options.` };
                }
                if (typeof item.correct !== 'number' || item.correct < 0 || item.correct >= item.options.length) {
                    return { ok: false, error: `Quiz item ${q + 1} in "${subject}" has an invalid correct index.` };
                }
            }
        }
    }

    return { ok: true };
}
