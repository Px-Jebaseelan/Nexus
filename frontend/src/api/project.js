import api from './axiosInstance';

export const getProjects = (workspaceId) => api.get(`/workspaces/${workspaceId}/projects`);
export const createProject = (workspaceId, data) => api.post(`/workspaces/${workspaceId}/projects`, data);
export const getProject = (id) => api.get(`/projects/${id}`);
export const updateProject = (id, data) => api.patch(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const addProjectMember = (id, userId) => api.post(`/projects/${id}/members`, { userId });
export const removeProjectMember = (id, userId) => api.delete(`/projects/${id}/members/${userId}`);
export const getProjectAnalytics = (id) => api.get(`/projects/${id}/analytics`);
