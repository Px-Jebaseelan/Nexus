import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
    getConversations,
    getOrCreateConversation,
    getMessages,
    sendMessage,
    markMessagesAsRead,
    deleteMessage,
    editMessage,
    archiveConversation
} from '../api/message';

export const fetchConversations = createAsyncThunk('messages/fetchConversations', async (_, { rejectWithValue }) => {
    try {
        const { data } = await getConversations();
        return data.conversations;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to load conversations');
    }
});

export const createOrFetchConversation = createAsyncThunk('messages/createOrFetch', async (userId, { rejectWithValue }) => {
    try {
        const { data } = await getOrCreateConversation(userId);
        return data.conversation;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to open conversation');
    }
});

export const fetchMessagesById = createAsyncThunk('messages/fetchById', async ({ conversationId, page = 1 }, { rejectWithValue }) => {
    try {
        const { data } = await getMessages(conversationId, page);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to load messages');
    }
});

export const sendNewMessage = createAsyncThunk('messages/send', async ({ conversationId, content, attachments = [] }, { rejectWithValue }) => {
    try {
        const { data } = await sendMessage(conversationId, content, attachments);
        return data.message;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to send message');
    }
});

export const markAsRead = createAsyncThunk('messages/markRead', async (conversationId, { rejectWithValue }) => {
    try {
        await markMessagesAsRead(conversationId);
        return conversationId;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to mark as read');
    }
});

export const removeMessage = createAsyncThunk('messages/delete', async (messageId, { rejectWithValue }) => {
    try {
        await deleteMessage(messageId);
        return messageId;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to delete message');
    }
});

export const updateMessage = createAsyncThunk('messages/edit', async ({ messageId, content }, { rejectWithValue }) => {
    try {
        const { data } = await editMessage(messageId, content);
        return data.message;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to edit message');
    }
});

export const archiveChat = createAsyncThunk('messages/archive', async (conversationId, { rejectWithValue }) => {
    try {
        await archiveConversation(conversationId);
        return conversationId;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to archive conversation');
    }
});

const messagesSlice = createSlice({
    name: 'messages',
    initialState: {
        conversations: [],
        currentConversation: null,
        currentMessages: [],
        loading: false,
        error: null,
        pagination: null,
        typingUsers: {}, // { conversationId: [userId] }
    },
    reducers: {
        setCurrentConversation: (state, action) => {
            state.currentConversation = action.payload;
            state.currentMessages = [];
            state.error = null;
        },
        addMessage: (state, action) => {
            state.currentMessages.push(action.payload);
        },
        updateMessageLocal: (state, action) => {
            const idx = state.currentMessages.findIndex(m => m._id === action.payload._id);
            if (idx !== -1) {
                state.currentMessages[idx] = action.payload;
            }
        },
        removeMessageLocal: (state, action) => {
            state.currentMessages = state.currentMessages.filter(m => m._id !== action.payload);
        },
        setTypingUsers: (state, action) => {
            state.typingUsers = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Conversations
            .addCase(fetchConversations.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchConversations.fulfilled, (state, action) => {
                state.loading = false;
                state.conversations = action.payload;
            })
            .addCase(fetchConversations.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Create/Fetch Conversation
            .addCase(createOrFetchConversation.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createOrFetchConversation.fulfilled, (state, action) => {
                state.loading = false;
                state.currentConversation = action.payload;
                state.currentMessages = [];
                // Add to conversations list if not exists
                if (!state.conversations.find(c => c._id === action.payload._id)) {
                    state.conversations.unshift(action.payload);
                }
            })
            .addCase(createOrFetchConversation.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Fetch Messages
            .addCase(fetchMessagesById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMessagesById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentMessages = action.payload.messages;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchMessagesById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Send Message
            .addCase(sendNewMessage.pending, (state, action) => {
                // Optimistic update - add temporary message
                const tempId = `temp-${Date.now()}`;
                state.currentMessages.push({
                    _id: tempId,
                    content: action.meta.arg.content,
                    sender: { _id: 'current-user' },
                    createdAt: new Date(),
                    readBy: [],
                    pending: true
                });
            })
            .addCase(sendNewMessage.fulfilled, (state, action) => {
                // Replace temp message with actual message
                const tempIdx = state.currentMessages.findIndex(m => m.pending);
                if (tempIdx !== -1) {
                    state.currentMessages[tempIdx] = action.payload;
                } else {
                    state.currentMessages.push(action.payload);
                }
            })
            .addCase(sendNewMessage.rejected, (state, action) => {
                // Remove failed optimistic message
                state.currentMessages = state.currentMessages.filter(m => !m.pending);
                state.error = action.payload;
            })

            // Mark As Read
            .addCase(markAsRead.pending, (state) => {
                state.error = null;
            })
            .addCase(markAsRead.fulfilled, (state, action) => {
                const convIdx = state.conversations.findIndex(c => c._id === action.payload);
                if (convIdx !== -1) {
                    state.conversations[convIdx].unreadCount = 0;
                }
            })
            .addCase(markAsRead.rejected, (state, action) => {
                state.error = action.payload;
            })

            // Delete Message
            .addCase(removeMessage.fulfilled, (state, action) => {
                state.currentMessages = state.currentMessages.filter(m => m._id !== action.payload);
            })

            // Edit Message
            .addCase(updateMessage.fulfilled, (state, action) => {
                const idx = state.currentMessages.findIndex(m => m._id === action.payload._id);
                if (idx !== -1) {
                    state.currentMessages[idx] = action.payload;
                }
            })

            // Archive Conversation
            .addCase(archiveChat.fulfilled, (state, action) => {
                state.conversations = state.conversations.filter(c => c._id !== action.payload);
                if (state.currentConversation?._id === action.payload) {
                    state.currentConversation = null;
                    state.currentMessages = [];
                }
            });
    },
});

export const {
    setCurrentConversation,
    addMessage,
    updateMessageLocal,
    removeMessageLocal,
    setTypingUsers,
    clearError
} = messagesSlice.actions;

export default messagesSlice.reducer;
