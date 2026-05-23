import api from './axiosInstance';

export const getTasks = (projectId) => api.get(`/projects/${projectId}/tasks`);
export const createTask = (projectId, data) => api.post(`/projects/${projectId}/tasks`, data);
export const getTask = (id) => api.get(`/tasks/${id}`);
export const updateTask = (id, data) => api.patch(`/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const addComment = (id, text) => api.post(`/tasks/${id}/comments`, { text });
export const deleteComment = (id, commentId) => api.delete(`/tasks/${id}/comments/${commentId}`);
export const getMyTasks = () => api.get('/tasks/my-tasks');
