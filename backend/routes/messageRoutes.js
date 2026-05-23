import express from 'express';
import {
    getConversations,
    getOrCreateConversation,
    getMessages,
    sendMessage,
    markMessageAsRead,
    deleteMessage,
    editMessage,
    archiveConversation
} from '../controllers/messageController.js';
import { authMiddleware } from '../middleware/auth.js';
import { messageValidation, conversationValidation, validate } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Conversations
router.get('/conversations', getConversations);
router.post('/conversations', conversationValidation, validate, getOrCreateConversation);
router.post('/conversations/:conversationId/archive', archiveConversation);

// Messages
router.get('/conversations/:conversationId/messages', getMessages);
router.post('/conversations/:conversationId/messages', messageValidation, validate, sendMessage);
router.put('/conversations/:conversationId/read', markMessageAsRead);

// Message operations
router.delete('/messages/:messageId', deleteMessage);
router.patch('/messages/:messageId', messageValidation, validate, editMessage);

export default router;
