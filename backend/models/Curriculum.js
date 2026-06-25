import mongoose from 'mongoose';

const CurriculumSchema = new mongoose.Schema({
    /** Single document key — curriculum is stored as one global document */
    key: {
        type: String,
        default: 'main',
        unique: true
    },
    /** Nested map: subject name -> { units: [...] } */
    data: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    updatedBy: {
        type: String,
        trim: true
    }
});

CurriculumSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

const Curriculum = mongoose.model('Curriculum', CurriculumSchema);
export default Curriculum;
