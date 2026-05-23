import api from './axiosInstance';

export const getWorkspaces = () => api.get('/workspaces');
export const createWorkspace = (data) => api.post('/workspaces', data);
export const getWorkspace = (id) => api.get(`/workspaces/${id}`);
export const updateWorkspace = (id, data) => api.patch(`/workspaces/${id}`, data);
export const deleteWorkspace = (id) => api.delete(`/workspaces/${id}`);
export const inviteMember = (id, data) => api.post(`/workspaces/${id}/invite`, data);
export const updateMemberRole = (id, userId, role) => api.patch(`/workspaces/${id}/members/${userId}`, { role });
export const removeMember = (id, userId) => api.delete(`/workspaces/${id}/members/${userId}`);
export const getWorkspaceAnalytics = (id) => api.get(`/workspaces/${id}/analytics`);
export const getWorkspaceActivity = (id) => api.get(`/workspaces/${id}/activity`);
export const getSearchWorkspace = (id, query) => api.get(`/search?workspaceId=${id}&q=${encodeURIComponent(query)}`);
