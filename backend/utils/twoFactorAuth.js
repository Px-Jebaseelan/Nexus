import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';

/**
 * Generate TOTP secret for a user
 * @param {string} email - User email
 * @returns {object} Secret and QR code data
 */
export const generateTOTPSecret = async (email) => {
    try {
        const secret = speakeasy.generateSecret({
            name: `Nexus (${email})`,
            issuer: 'Nexus',
            length: 32
        });

        // Generate QR code
        const qrCode = await QRCode.toDataURL(secret.otpauth_url);

        return {
            secret: secret.base32,
            manualEntry: secret.base32,
            qrCode: qrCode,
            otpauthUrl: secret.otpauth_url
        };
    } catch (error) {
        throw new Error(`Failed to generate TOTP secret: ${error.message}`);
    }
};

/**
 * Verify TOTP token against secret
 * @param {string} secret - TOTP secret (base32 encoded)
 * @param {string} token - 6-digit code from authenticator app
 * @param {number} window - Number of 30-second windows to check (default: 2, ±30 seconds)
 * @returns {boolean} Token is valid
 */
export const verifyTOTPToken = (secret, token, window = 2) => {
    try {
        const isValid = speakeasy.totp.verify({
            secret: secret,
            encoding: 'base32',
            token: token,
            window: window
        });

        return isValid;
    } catch (error) {
        console.error('TOTP verification error:', error);
        return false;
    }
};

/**
 * Generate backup codes for account recovery
 * @param {number} count - Number of backup codes to generate (default: 10)
 * @returns {array} Array of backup codes
 */
export const generateBackupCodes = (count = 10) => {
    const codes = [];
    for (let i = 0; i < count; i++) {
        // Generate 8-character alphanumeric codes
        const code = crypto.randomBytes(4).toString('hex').toUpperCase();
        codes.push(`${code.substring(0, 4)}-${code.substring(4)}`);
    }
    return codes;
};

/**
 * Hash a backup code (for storage)
 * @param {string} code - Backup code to hash
 * @returns {string} Hashed code
 */
export const hashBackupCode = (code) => {
    return crypto
        .createHash('sha256')
        .update(code)
        .digest('hex');
};

/**
 * Verify backup code against stored hashed codes
 * @param {string} code - Backup code to verify
 * @param {array} backupCodes - Array of stored backup code objects
 * @returns {object} {isValid, codeIndex}
 */
export const verifyBackupCode = (code, backupCodes) => {
    const codeHash = hashBackupCode(code);
    const codeIndex = backupCodes.findIndex(
        bc => bc.code === codeHash && !bc.used
    );

    return {
        isValid: codeIndex !== -1,
        codeIndex: codeIndex
    };
};

/**
 * Mark backup code as used
 * @param {array} backupCodes - Array of backup code objects
 * @param {number} codeIndex - Index of code to mark as used
 * @returns {array} Updated backup codes array
 */
export const markBackupCodeAsUsed = (backupCodes, codeIndex) => {
    if (codeIndex >= 0 && codeIndex < backupCodes.length) {
        backupCodes[codeIndex].used = true;
    }
    return backupCodes;
};

/**
 * Generate temporary JWT for 2FA verification during login
 * Note: Implement using your existing JWT utility
 */
export const generate2FAToken = (userId, expiresIn = '5m') => {
    // This will be implemented in authController using your existing generateToken utility
    // Token should include: userId, requiresTwoFactor: true, and be short-lived
    return null;
};

export default {
    generateTOTPSecret,
    verifyTOTPToken,
    generateBackupCodes,
    hashBackupCode,
    verifyBackupCode,
    markBackupCodeAsUsed,
    generate2FAToken
};
