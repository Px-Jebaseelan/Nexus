import api from './axiosInstance';

export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const logoutUser = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me');
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (data) => api.post('/auth/reset-password', data);
export const updateProfile = (data) => api.put('/auth/update-profile', data);
export const updatePassword = (data) => api.put('/auth/update-password', data);
export const updatePreferences = (preferences) => api.put('/auth/preferences', { preferences });
export const revokeSessions = () => api.post('/auth/revoke-sessions');
