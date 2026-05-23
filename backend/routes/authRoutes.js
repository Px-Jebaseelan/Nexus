import express from 'express';
import passport from 'passport';
import { register, login, logout, getMe, forgotPassword, resetPassword, verifyGoogleToken, updateProfile, updatePassword, updatePreferences, revokeSessions } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import generateToken from '../utils/generateToken.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfile);
router.put('/update-password', protect, updatePassword);
router.put('/preferences', protect, updatePreferences);
router.post('/revoke-sessions', protect, revokeSessions);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/google/token', verifyGoogleToken);

// Google OAuth (Passport) — Passport-based flow (optional, for server-side OAuth)
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth_failed` }),
    (req, res) => {
        const token = generateToken(req.user._id, req.user.sessionVersion);
        res.redirect(`${process.env.CLIENT_URL}/auth/google/success?token=${token}`);
    }
);

export default router;
