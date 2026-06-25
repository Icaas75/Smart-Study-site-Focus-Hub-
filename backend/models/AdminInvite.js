import mongoose from 'mongoose';
import crypto from 'crypto';

const AdminInviteSchema = new mongoose.Schema({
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

AdminInviteSchema.statics.createToken = function createToken() {
    return crypto.randomBytes(32).toString('hex');
};

const AdminInvite = mongoose.model('AdminInvite', AdminInviteSchema);
export default AdminInvite;
