import api from './axiosInstance';

// Conversations
export const getConversations = () => api.get('/messages/conversations');
export const getOrCreateConversation = (userId) => api.post('/messages/conversations', { userId });
export const archiveConversation = (conversationId) => api.post(`/messages/conversations/${conversationId}/archive`);

// Messages
export const getMessages = (conversationId, page = 1, limit = 50) =>
    api.get(`/messages/conversations/${conversationId}/messages`, { params: { page, limit } });

export const sendMessage = (conversationId, content, attachments = []) =>
    api.post(`/messages/conversations/${conversationId}/messages`, { content, attachments });

export const markMessagesAsRead = (conversationId) =>
    api.put(`/messages/conversations/${conversationId}/read`);

export const deleteMessage = (messageId) =>
    api.delete(`/messages/messages/${messageId}`);

export const editMessage = (messageId, content) =>
    api.patch(`/messages/messages/${messageId}`, { content });
