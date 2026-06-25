import Curriculum from '../models/Curriculum.js';
import defaultCurriculum from '../data/defaultCurriculum.js';

export async function ensureCurriculumSeeded() {
    const existing = await Curriculum.findOne({ key: 'main' });
    if (existing) {
        return existing;
    }

    const doc = new Curriculum({
        key: 'main',
        data: JSON.parse(JSON.stringify(defaultCurriculum)),
        updatedBy: 'system-seed'
    });
    await doc.save();
    console.log('📚 Curriculum seeded into MongoDB');
    return doc;
}

export function getDefaultCurriculum() {
    return JSON.parse(JSON.stringify(defaultCurriculum));
}
