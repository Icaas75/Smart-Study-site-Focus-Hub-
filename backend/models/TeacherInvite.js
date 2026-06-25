import mongoose from 'mongoose';
import crypto from 'crypto';

const TeacherInviteSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    name: {
        type: String,
        trim: true,
        required: true
    },
    assignedSubjects: {
        type: [String],
        default: []
    },
    invitedBy: {
        type: String,
        lowercase: true,
        trim: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    usedAt: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

TeacherInviteSchema.statics.createToken = function createToken() {
    return crypto.randomBytes(32).toString('hex');
};

const TeacherInvite = mongoose.model('TeacherInvite', TeacherInviteSchema);
export default TeacherInvite;
