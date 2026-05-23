import express from 'express';
import {
    enableTwoFactorSetup,
    confirmTwoFactorEnable,
    verifyTwoFactorLogin,
    disableTwoFactor,
    getBackupCodes
} from '../controllers/twoFactorController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All 2FA routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/2fa/setup
 * @desc    Get 2FA setup info (QR code + secret)
 * @access  Private
 */
router.get('/setup', enableTwoFactorSetup);

/**
 * @route   POST /api/2fa/confirm
 * @desc    Confirm 2FA setup with verification code
 * @body    { code: string }
 * @access  Private
 */
router.post('/confirm', confirmTwoFactorEnable);

/**
 * @route   POST /api/2fa/verify
 * @desc    Verify 2FA code during login
 * @body    { token: string, code: string } - token is temporary JWT, code is 6-digit OTP
 * @access  Public (uses temporary token)
 */
router.post('/verify', verifyTwoFactorLogin);

/**
 * @route   POST /api/2fa/disable
 * @desc    Disable 2FA (requires password verification)
 * @body    { password: string }
 * @access  Private
 */
router.post('/disable', disableTwoFactor);

/**
 * @route   GET /api/2fa/backup-codes
 * @desc    Generate new backup codes (requires recent authentication)
 * @access  Private
 */
router.get('/backup-codes', getBackupCodes);

export default router;
