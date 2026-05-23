import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loginUser, registerUser, logoutUser, getMe, updateProfile, updatePassword } from '../api/auth';

const savedUser = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();
const savedToken = localStorage.getItem('token');

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
    try {
        const { data } = await loginUser(credentials);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
});

export const signup = createAsyncThunk('auth/signup', async (userData, { rejectWithValue }) => {
    try {
        const { data } = await registerUser(userData);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
    try {
        const { data } = await getMe();
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch user');
    }
});

export const logoutAsync = createAsyncThunk('auth/logout', async () => {
    try { await logoutUser(); } catch {}
});

export const updateMe = createAsyncThunk('auth/updateMe', async (userData, { rejectWithValue }) => {
    try {
        const { data } = await updateProfile(userData);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Update failed');
    }
});

export const changePassword = createAsyncThunk('auth/changePassword', async (passwordData, { rejectWithValue }) => {
    try {
        const { data } = await updatePassword(passwordData);
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Password update failed');
    }
});

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: savedUser || null,
        token: savedToken || null,
        isAuthenticated: !!(savedUser && savedToken),
        loading: false,
        error: null,
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.error = null;
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        },
        setCredentials: (state, action) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.isAuthenticated = true;
            localStorage.setItem('user', JSON.stringify(action.payload.user));
            localStorage.setItem('token', action.payload.token);
        },
        clearError: (state) => { state.error = null; },
    },
    extraReducers: (builder) => {
        const handleAuth = (state, action) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.isAuthenticated = true;
            state.loading = false;
            state.error = null;
            localStorage.setItem('user', JSON.stringify(action.payload.user));
            localStorage.setItem('token', action.payload.token);
        };

        builder
            .addCase(login.pending, (s) => { s.loading = true; s.error = null; })
            .addCase(login.fulfilled, handleAuth)
            .addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

            .addCase(signup.pending, (s) => { s.loading = true; s.error = null; })
            .addCase(signup.fulfilled, handleAuth)
            .addCase(signup.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

            .addCase(fetchMe.pending, (s) => { s.loading = true; })
            .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload.user; s.loading = false; })
            .addCase(fetchMe.rejected, (s) => { s.loading = false; })

            .addCase(logoutAsync.fulfilled, (s) => {
                s.user = null; s.token = null; s.isAuthenticated = false;
                localStorage.removeItem('user'); localStorage.removeItem('token');
            })
            
            .addCase(updateMe.pending, (s) => { s.loading = true; s.error = null; })
            .addCase(updateMe.fulfilled, (s, a) => {
                s.user = a.payload.user;
                s.loading = false;
                localStorage.setItem('user', JSON.stringify(a.payload.user));
            })
            .addCase(updateMe.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

            .addCase(changePassword.pending, (s) => { s.loading = true; s.error = null; })
            .addCase(changePassword.fulfilled, (s, a) => {
                s.user = a.payload.user;
                s.token = a.payload.token;
                s.loading = false;
                localStorage.setItem('user', JSON.stringify(a.payload.user));
                localStorage.setItem('token', a.payload.token);
            })
            .addCase(changePassword.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
    },
});

export const { logout, setCredentials, clearError } = authSlice.actions;
export default authSlice.reducer;
