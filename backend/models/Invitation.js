import mongoose from 'mongoose';

const invitationSchema = new mongoose.Schema({
    email: { type: String, required: true, lowercase: true, trim: true },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'revoked'], default: 'pending' },
    token: { type: String, unique: true },
}, { timestamps: true });

// Prevent duplicate invitations for the same email in the same workspace
invitationSchema.index({ email: 1, workspace: 1 }, { unique: true });

const Invitation = mongoose.model('Invitation', invitationSchema);
export default Invitation;
