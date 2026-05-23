import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }],
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace'
    },
    name: String, // For group chats (optional)
    isGroup: { type: Boolean, default: false },
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message'
    },
    lastMessageAt: Date,
    unreadCount: { type: Number, default: 0 },
    archivedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    deletedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
}, { timestamps: true });

// Index for faster lookups
conversationSchema.index({ workspace: 1 });
conversationSchema.index({ lastMessageAt: -1 });

// Ensure unique conversation between two users (for DMs)
conversationSchema.index(
    { participants: 1 },
    { 
        unique: true,
        sparse: true,
        partialFilterExpression: { isGroup: false }
    }
);

const Conversation = mongoose.model('Conversation', conversationSchema);
export default Conversation;
