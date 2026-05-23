import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getNotifications, markAsRead as markRead, markAllAsRead as markAll } from '../api/notification';

export const fetchNotifications = createAsyncThunk('notifications/fetch', async (_, { rejectWithValue }) => {
    try {
        const { data } = await getNotifications();
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message);
    }
});

export const markNotificationRead = createAsyncThunk('notifications/markOne', async (id, { rejectWithValue }) => {
    try {
        await markRead(id);
        return id;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message);
    }
});

export const markAllNotificationsRead = createAsyncThunk('notifications/markAll', async (_, { rejectWithValue }) => {
    try {
        await markAll();
    } catch (err) {
        return rejectWithValue(err.response?.data?.message);
    }
});

const notificationSlice = createSlice({
    name: 'notifications',
    initialState: {
        notifications: [],
        unreadCount: 0,
        loading: false,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase('auth/logout', (s) => {
                s.notifications = [];
                s.unreadCount = 0;
            })
            .addCase('auth/logout/fulfilled', (s) => {
                s.notifications = [];
                s.unreadCount = 0;
            })
            .addCase(fetchNotifications.pending, (s) => { s.loading = true; })
            .addCase(fetchNotifications.fulfilled, (s, a) => {
                s.notifications = a.payload.notifications;
                s.unreadCount = a.payload.unreadCount;
                s.loading = false;
            })
            .addCase(markNotificationRead.fulfilled, (s, a) => {
                const n = s.notifications.find(n => n._id === a.payload);
                if (n && !n.read) { n.read = true; s.unreadCount = Math.max(0, s.unreadCount - 1); }
            })
            .addCase(markAllNotificationsRead.fulfilled, (s) => {
                s.notifications = s.notifications.map(n => ({ ...n, read: true }));
                s.unreadCount = 0;
            });
    },
});

export default notificationSlice.reducer;
