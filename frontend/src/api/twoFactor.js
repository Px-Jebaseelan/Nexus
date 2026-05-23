import axiosInstance from './axiosInstance';

/**
 * Get 2FA setup info (QR code + secret)
 */
export const getTwoFactorSetup = async () => {
    try {
        const response = await axiosInstance.get('/2fa/setup');
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Confirm 2FA enable with verification code
 * @param {string} code - 6-digit verification code
 * @param {string} secret - TOTP secret from setup
 */
export const confirmTwoFactor = async (code, secret) => {
    try {
        const response = await axiosInstance.post('/2fa/confirm', { code, secret });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Verify 2FA code during login
 * @param {string} token - Temporary JWT token
 * @param {string} code - 6-digit verification code or backup code
 */
export const verifyTwoFactorLogin = async (token, code) => {
    try {
        // Use temporary token for this request
        const response = await axiosInstance.post('/2fa/verify', { token, code }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Disable 2FA (requires password)
 * @param {string} password - User password
 */
export const disableTwoFactor = async (password) => {
    try {
        const response = await axiosInstance.post('/2fa/disable', { password });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Generate new backup codes
 */
export const getNewBackupCodes = async () => {
    try {
        const response = await axiosInstance.get('/2fa/backup-codes');
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export default {
    getTwoFactorSetup,
    confirmTwoFactor,
    verifyTwoFactorLogin,
    disableTwoFactor,
    getNewBackupCodes
};
