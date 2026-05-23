import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    password: { type: String, select: false, minlength: 6 },
    avatar: { type: String, default: null },
    googleId: { type: String, default: null },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    workspaces: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Workspace' }],
    plan: { type: String, enum: ['free', 'pro', 'team'], default: 'free' },
    bio: { type: String, default: '' },
    location: { type: String, default: '' },
    website: { type: String, default: '' },
    github: { type: String, default: '' },
    twitter: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    preferences: {
        emailAlerts: { type: Boolean, default: true },
        pushNotifications: { type: Boolean, default: true },
        taskUpdates: { type: Boolean, default: true },
        performanceDigest: { type: Boolean, default: false }
    },
    sessionVersion: { type: Number, default: 0 },
    // Two-Factor Authentication fields
    twoFactorEnabled: { type: Boolean, default: true },
    twoFactorSecret: { type: String, select: false }, // TOTP secret, encrypted
    twoFactorBackupCodes: [{ 
        code: { type: String, required: true }, // Hashed backup codes
        used: { type: Boolean, default: false }
    }],
    twoFactorEnabledAt: Date,
}, { timestamps: true });

userSchema.pre('save', async function (next) {
    if (!this.isModified('password') || !this.password) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
