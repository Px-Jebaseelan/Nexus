import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getWorkspaces, createWorkspace, getWorkspace, getWorkspaceAnalytics, getWorkspaceActivity, getSearchWorkspace } from '../api/workspace';

export const fetchWorkspaces = createAsyncThunk('workspace/fetchAll', async (_, { rejectWithValue }) => {
    try {
        const { data } = await getWorkspaces();
        return data.workspaces;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to load workspaces');
    }
});

export const fetchWorkspace = createAsyncThunk('workspace/fetchOne', async (id, { rejectWithValue }) => {
    try {
        const { data } = await getWorkspace(id);
        return data.workspace;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to load workspace');
    }
});

export const createWorkspaceAsync = createAsyncThunk('workspace/create', async (workspaceData, { rejectWithValue }) => {
    try {
        const { data } = await createWorkspace(workspaceData);
        return data.workspace;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to create workspace');
    }
});

export const fetchAnalytics = createAsyncThunk('workspace/analytics', async (id, { rejectWithValue }) => {
    try {
        const { data } = await getWorkspaceAnalytics(id);
        return data.analytics;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message);
    }
});

export const fetchActivity = createAsyncThunk('workspace/activity', async (id, { rejectWithValue }) => {
    try {
        const { data } = await getWorkspaceActivity(id);
        return data.activities;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message);
    }
});

export const fetchSearchResults = createAsyncThunk('workspace/search', async ({ id, query }, { rejectWithValue }) => {
    try {
        const { data } = await getSearchWorkspace(id, query);
        return data.results;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Search failed');
    }
});

const workspaceSlice = createSlice({
    name: 'workspace',
    initialState: {
        workspaces: null,
        currentWorkspace: null,
        analytics: null,
        activity: [],
        searchResults: { projects: [], tasks: [], meta: {} },
        loading: false,
        error: null,
    },
    reducers: {
        setCurrentWorkspace: (state, action) => {
            const ws = state.workspaces?.find(w => w._id === action.payload);
            if (ws) {
                state.currentWorkspace = ws;
                localStorage.setItem('currentWorkspaceId', ws._id);
            }
        },
        resetWorkspace: (state) => {
            state.workspaces = null;
            state.currentWorkspace = null;
            state.analytics = null;
            state.activity = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase('auth/logout', (s) => {
                s.workspaces = null;
                s.currentWorkspace = null;
                s.analytics = null;
                s.activity = [];
                s.searchResults = { projects: [], tasks: [], meta: {} };
                localStorage.removeItem('currentWorkspaceId');
            })
            .addCase('auth/logout/fulfilled', (s) => {
                s.workspaces = null;
                s.currentWorkspace = null;
                s.analytics = null;
                s.activity = [];
                s.searchResults = { projects: [], tasks: [], meta: {} };
                localStorage.removeItem('currentWorkspaceId');
            })
            .addCase(fetchWorkspaces.pending, (s) => { s.loading = true; s.error = null; })
            .addCase(fetchWorkspaces.fulfilled, (s, a) => {
                s.workspaces = a.payload;
                s.loading = false;
                if (a.payload.length > 0) {
                    const savedWorkspaceId = localStorage.getItem('currentWorkspaceId');
                    const saved = savedWorkspaceId ? a.payload.find(w => w._id === savedWorkspaceId) : null;
                    s.currentWorkspace = saved || a.payload[0];
                    if (s.currentWorkspace) localStorage.setItem('currentWorkspaceId', s.currentWorkspace._id);
                } else {
                    s.currentWorkspace = null;
                    localStorage.removeItem('currentWorkspaceId');
                }
            })
            .addCase(fetchWorkspaces.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

            .addCase(fetchWorkspace.pending, (s) => { s.loading = true; })
            .addCase(fetchWorkspace.fulfilled, (s, a) => {
                s.loading = false;
                s.currentWorkspace = a.payload;
                if (s.workspaces) {
                    const idx = s.workspaces.findIndex(w => w._id === a.payload._id);
                    if (idx >= 0) s.workspaces[idx] = a.payload;
                }
            })
            .addCase(fetchWorkspace.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

            .addCase(createWorkspaceAsync.fulfilled, (s, a) => {
                if (!s.workspaces) s.workspaces = [];
                s.workspaces.push(a.payload);
                s.currentWorkspace = a.payload;
                localStorage.setItem('currentWorkspaceId', a.payload._id);
            })

            .addCase(fetchAnalytics.fulfilled, (s, a) => { s.analytics = a.payload; })
            .addCase(fetchActivity.fulfilled, (s, a) => { s.activity = a.payload; })
            .addCase(fetchSearchResults.pending, (s) => { s.loading = true; })
            .addCase(fetchSearchResults.fulfilled, (s, a) => { 
                s.loading = false; 
                s.searchResults = a.payload; 
            })
            .addCase(fetchSearchResults.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
    },
});

export const { setCurrentWorkspace, resetWorkspace } = workspaceSlice.actions;
export default workspaceSlice.reducer;