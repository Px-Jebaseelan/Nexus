import mongoose from 'mongoose';
import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import User from '../models/User.js';

// @desc    Get all conversations for user
export const getConversations = async (req, res, next) => {
    try {
        const conversations = await Conversation.find({ 
            participants: req.user._id,
            $or: [
                { archivedBy: { $ne: req.user._id } },
                { isGroup: true }
            ]
        })
            .populate('participants', 'name email avatar')
            .populate('lastMessage')
            .sort({ lastMessageAt: -1 });

        const formattedConversations = conversations.map(conv => {
            const otherParticipants = conv.participants.filter(p => p._id.toString() !== req.user._id.toString());
            return {
                _id: conv._id,
                participants: conv.participants,
                otherParticipants,
                isGroup: conv.isGroup,
                name: conv.name || otherParticipants.map(p => p.name).join(', '),
                lastMessage: conv.lastMessage,
                lastMessageAt: conv.lastMessageAt,
                unreadCount: conv.unreadCount || 0,
                createdAt: conv.createdAt,
            };
        });

        res.status(200).json({ success: true, conversations: formattedConversations });
    } catch (err) {
        next(err);
    }
};

// @desc    Get or create a direct message conversation
export const getOrCreateConversation = async (req, res, next) => {
    try {
        const { userId: otherUserId } = req.body;

        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID format' });
        }

        if (otherUserId === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'Cannot message yourself' });
        }

        const otherUser = await User.findById(otherUserId);
        if (!otherUser) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Find or create conversation
        let conversation = await Conversation.findOne({
            participants: { $all: [req.user._id, otherUserId] },
            isGroup: false
        }).populate('participants', 'name email avatar').populate('lastMessage');

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [req.user._id, otherUserId],
                isGroup: false
            });
            await conversation.populate('participants', 'name email avatar');
        }

        const otherParticipants = conversation.participants.filter(p => p._id.toString() !== req.user._id.toString());

        res.status(200).json({
            success: true,
            conversation: {
                _id: conversation._id,
                participants: conversation.participants,
                otherParticipants,
                isGroup: conversation.isGroup,
                name: otherParticipants.map(p => p.name).join(', '),
                lastMessage: conversation.lastMessage,
                lastMessageAt: conversation.lastMessageAt,
            }
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get messages in a conversation
export const getMessages = async (req, res, next) => {
    try {
        const { conversationId } = req.params;
        const { page = 1, limit = 50 } = req.query;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        // Check if user is participant
        const isParticipant = conversation.participants.some(p => p.toString() === req.user._id.toString());
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        // Validate pagination parameters
        const parsedPage = Math.max(1, parseInt(page) || 1);
        const parsedLimit = Math.min(100, Math.max(1, parseInt(limit) || 50));
        const skip = (parsedPage - 1) * parsedLimit;

        const messages = await Message.find({ conversation: conversationId, deletedAt: null })
            .populate('sender', 'name avatar email')
            .sort({ createdAt: 1 })
            .skip(skip)
            .limit(parsedLimit);

        const total = await Message.countDocuments({ conversation: conversationId, deletedAt: null });

        res.status(200).json({
            success: true,
            messages,
            pagination: {
                total,
                page: parsedPage,
                pages: Math.ceil(total / parsedLimit)
            }
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Send a message
export const sendMessage = async (req, res, next) => {
    try {
        const { conversationId } = req.params;
        const { content, attachments = [] } = req.body;

        if (!content?.trim()) {
            return res.status(400).json({ success: false, message: 'Message content is required' });
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        // Check if user is participant
        const isParticipant = conversation.participants.some(p => p.toString() === req.user._id.toString());
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        // Validate and sanitize attachments
        const validatedAttachments = Array.isArray(attachments) ? 
            attachments.filter(att => {
                if (typeof att !== 'object' || !att.url || !att.type) return false;
                try {
                    new URL(att.url);
                    return att.size <= 50 * 1024 * 1024; // Max 50MB
                } catch {
                    return false;
                }
            }) : [];

        const message = await Message.create({
            conversation: conversationId,
            sender: req.user._id,
            content: content.trim(),
            attachments: validatedAttachments,
            readBy: [{ user: req.user._id, readAt: new Date() }]
        });

        // Update conversation's lastMessage
        conversation.lastMessage = message._id;
        conversation.lastMessageAt = new Date();
        await conversation.save();

        const populatedMessage = await message.populate('sender', 'name avatar email');

        res.status(201).json({ success: true, message: populatedMessage });
    } catch (err) {
        next(err);
    }
};

// @desc    Mark message as read
export const markMessageAsRead = async (req, res, next) => {
    try {
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        // Check if user is participant
        const isParticipant = conversation.participants.some(p => 
            p.toString() === req.user._id.toString()
        );
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        const result = await Message.updateMany(
            {
                conversation: conversationId,
                'readBy.user': { $ne: req.user._id },
                deletedAt: null
            },
            {
                $push: {
                    readBy: {
                        user: req.user._id,
                        readAt: new Date()
                    }
                }
            }
        );

        res.status(200).json({ 
            success: true, 
            message: 'Messages marked as read',
            markedCount: result.modifiedCount
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete message (soft delete)
export const deleteMessage = async (req, res, next) => {
    try {
        const { messageId } = req.params;

        const message = await Message.findById(messageId);
        if (!message) {
            return res.status(404).json({ success: false, message: 'Message not found' });
        }

        // Only sender can delete
        if (message.sender.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Cannot delete other users messages' });
        }

        message.deletedAt = new Date();
        await message.save();

        res.status(200).json({ success: true, message: 'Message deleted' });
    } catch (err) {
        next(err);
    }
};

// @desc    Edit message
export const editMessage = async (req, res, next) => {
    try {
        const { messageId } = req.params;
        const { content } = req.body;

        if (!content?.trim()) {
            return res.status(400).json({ success: false, message: 'Message content is required' });
        }

        const message = await Message.findById(messageId);
        if (!message) {
            return res.status(404).json({ success: false, message: 'Message not found' });
        }

        // Only sender can edit
        if (message.sender.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Cannot edit other users messages' });
        }

        message.content = content.trim();
        message.edited = true;
        message.editedAt = new Date();
        await message.save();

        const updated = await message.populate('sender', 'name avatar email');

        res.status(200).json({ success: true, message: updated });
    } catch (err) {
        next(err);
    }
};

// @desc    Archive conversation
export const archiveConversation = async (req, res, next) => {
    try {
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        const isParticipant = conversation.participants.some(p => p.toString() === req.user._id.toString());
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        if (!conversation.archivedBy.includes(req.user._id)) {
            conversation.archivedBy.push(req.user._id);
            await conversation.save();
        }

        res.status(200).json({ success: true, message: 'Conversation archived' });
    } catch (err) {
        next(err);
    }
};
