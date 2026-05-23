import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { 
        type: String, 
        required: true, 
        trim: true,
        maxlength: [5000, 'Message cannot exceed 5000 characters']
    },
    attachments: [{
        type: String, // URL or file path
        name: String,
        size: Number,
        mimeType: String
    }],
    readBy: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        readAt: { type: Date, default: Date.now }
    }],
    edited: { type: Boolean, default: false },
    editedAt: Date,
    deletedAt: Date, // Soft delete
}, { timestamps: true });

// Index for faster queries
messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });

const Message = mongoose.model('Message', messageSchema);
export default Message;
