import User from '../models/User.js';
import {
    generateTOTPSecret,
    verifyTOTPToken,
    generateBackupCodes,
    hashBackupCode,
    verifyBackupCode,
    markBackupCodeAsUsed
} from '../utils/twoFactorAuth.js';

/**
 * @desc    Get 2FA setup info (QR code + secret)
 * @route   GET /api/2fa/setup
 * @access  Private
 */
export const enableTwoFactorSetup = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (user.twoFactorEnabled) {
            return res.status(400).json({ success: false, message: '2FA is already enabled' });
        }

        // Generate new secret and QR code
        const { secret, manualEntry, qrCode } = await generateTOTPSecret(user.email);

        res.status(200).json({
            success: true,
            data: {
                secret: secret,
                manualEntry: manualEntry,
                qrCode: qrCode,
                message: 'Scan the QR code with your authenticator app'
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Confirm 2FA setup with verification code
 * @route   POST /api/2fa/confirm
 * @access  Private
 * @body    { code: string, secret: string }
 */
export const confirmTwoFactorEnable = async (req, res, next) => {
    try {
        const { code, secret } = req.body;
        const userId = req.user.id;

        if (!code || !secret) {
            return res.status(400).json({ success: false, message: 'Code and secret are required' });
        }

        // Verify the code is valid
        if (!verifyTOTPToken(secret, code)) {
            return res.status(400).json({ success: false, message: 'Invalid verification code' });
        }

        // Generate backup codes
        const backupCodes = generateBackupCodes(10);
        const hashedBackupCodes = backupCodes.map(code => ({
            code: hashBackupCode(code),
            used: false
        }));

        // Update user with 2FA data
        const user = await User.findByIdAndUpdate(
            userId,
            {
                twoFactorEnabled: true,
                twoFactorSecret: secret,
                twoFactorBackupCodes: hashedBackupCodes,
                twoFactorEnabledAt: new Date()
            },
            { new: true }
        );

        res.status(200).json({
            success: true,
            data: {
                twoFactorEnabled: true,
                backupCodes: backupCodes, // Send plain codes once (user must save them)
                message: 'Two-Factor Authentication enabled successfully. Save your backup codes in a safe place.'
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Verify 2FA code during login
 * @route   POST /api/2fa/verify
 * @access  Public (uses temporary JWT)
 * @body    { token: string, code: string }
 */
export const verifyTwoFactorLogin = async (req, res, next) => {
    try {
        const { token, code } = req.body;

        if (!token || !code) {
            return res.status(400).json({ success: false, message: 'Token and code are required' });
        }

        // Verify temporary JWT and extract user ID
        // This assumes you have JWT verification utility
        let userId;
        try {
            const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
            if (!decoded.requiresTwoFactor) {
                return res.status(401).json({ success: false, message: 'Invalid token' });
            }
            userId = decoded.id;
        } catch (err) {
            return res.status(401).json({ success: false, message: 'Invalid token format' });
        }

        const user = await User.findById(userId).select('+twoFactorSecret +twoFactorBackupCodes');

        if (!user || !user.twoFactorEnabled) {
            return res.status(400).json({ success: false, message: 'User or 2FA not found' });
        }

        // Try TOTP verification first
        if (verifyTOTPToken(user.twoFactorSecret, code)) {
            // Successful TOTP verification
            return res.status(200).json({
                success: true,
                data: {
                    verified: true,
                    message: '2FA verification successful'
                }
            });
        }

        // Try backup code verification
        const backupVerification = verifyBackupCode(code, user.twoFactorBackupCodes);
        if (backupVerification.isValid) {
            // Mark backup code as used
            user.twoFactorBackupCodes = markBackupCodeAsUsed(user.twoFactorBackupCodes, backupVerification.codeIndex);
            await user.save();

            return res.status(200).json({
                success: true,
                data: {
                    verified: true,
                    usedBackupCode: true,
                    message: '2FA verified with backup code. Please generate new backup codes.'
                }
            });
        }

        // Invalid code
        res.status(400).json({ success: false, message: 'Invalid verification code or backup code' });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Disable 2FA (requires password verification)
 * @route   POST /api/2fa/disable
 * @access  Private
 * @body    { password: string }
 */
export const disableTwoFactor = async (req, res, next) => {
    try {
        const { password } = req.body;
        const userId = req.user.id;

        if (!password) {
            return res.status(400).json({ success: false, message: 'Password is required' });
        }

        // Verify password
        const user = await User.findById(userId).select('+password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isPasswordValid = await user.matchPassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Invalid password' });
        }

        // Disable 2FA
        await User.findByIdAndUpdate(userId, {
            twoFactorEnabled: false,
            twoFactorSecret: null,
            twoFactorBackupCodes: [],
            twoFactorEnabledAt: null
        });

        res.status(200).json({
            success: true,
            data: { twoFactorEnabled: false },
            message: 'Two-Factor Authentication disabled successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Generate new backup codes
 * @route   GET /api/2fa/backup-codes
 * @access  Private
 */
export const getBackupCodes = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);

        if (!user || !user.twoFactorEnabled) {
            return res.status(400).json({ success: false, message: '2FA is not enabled' });
        }

        // Generate new backup codes
        const backupCodes = generateBackupCodes(10);
        const hashedBackupCodes = backupCodes.map(code => ({
            code: hashBackupCode(code),
            used: false
        }));

        // Update user
        await User.findByIdAndUpdate(userId, {
            twoFactorBackupCodes: hashedBackupCodes
        });

        res.status(200).json({
            success: true,
            data: {
                backupCodes: backupCodes,
                message: 'New backup codes generated. Save them in a safe place.'
            }
        });
    } catch (error) {
        next(error);
    }
};

export default {
    enableTwoFactorSetup,
    confirmTwoFactorEnable,
    verifyTwoFactorLogin,
    disableTwoFactor,
    getBackupCodes
};
