import mongoose from 'mongoose';

const UserProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    subjectProgress: {
        type: Object,
        default: {}
    },
    timeStudied: {
        type: Number,
        default: 0
    },
    pendingTasksCount: {
        type: Number,
        default: 0
    },
    overallProgress: {
        type: Number,
        default: 0
    },
    dictionaryHistory: {
        type: [String],
        default: []
    },
    studyStreak: {
        type: Number,
        default: 0
    },
    lastStudyDate: {
        type: String,
        default: ''
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt field on save
UserProgressSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const UserProgress = mongoose.model('UserProgress', UserProgressSchema);
export default UserProgress;
