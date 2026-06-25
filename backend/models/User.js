import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    name: {
        type: String,
        trim: true
    },
    role: {
        type: String,
        enum: ['student', 'teacher', 'sub_admin', 'admin'],
        default: 'student'
    },
    /** Subjects this teacher may edit (e.g. Chemistry, Biology) */
    assignedSubjects: {
        type: [String],
        default: []
    },
    /** True until the teacher completes the email invitation and sets a password */
    invitePending: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const User = mongoose.model('User', UserSchema);
export default User;
