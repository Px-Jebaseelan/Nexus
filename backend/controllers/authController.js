import crypto from 'crypto';
import User from '../models/User.js';
import Workspace from '../models/Workspace.js';
import Invitation from '../models/Invitation.js';
import { sendTokenResponse } from '../utils/generateToken.js';
import sendEmail from '../utils/sendEmail.js';

// Helper to handle pending invitations
const handlePendingInvitations = async (user) => {
    const invitations = await Invitation.find({ email: user.email, status: 'pending' });

    for (const invite of invitations) {
        // Add user to workspace
        await Workspace.findByIdAndUpdate(invite.workspace, {
            $addToSet: { members: { user: user._id, role: invite.role } }
        });

        // Add workspace to user
        await User.findByIdAndUpdate(user._id, {
            $addToSet: { workspaces: invite.workspace }
        });

        // Mark invitation as accepted
        invite.status = 'accepted';
        await invite.save();
    }
};

// @desc    Verify Google id_token (from @react-oauth/google button)
// @route   POST /api/auth/google/token
export const verifyGoogleToken = async (req, res, next) => {
    try {
        const { token } = req.body;
        if (!token) return res.status(400).json({ success: false, message: 'No token provided' });

        // Instantiate here so GOOGLE_CLIENT_ID is definitely loaded from dotenv
        const { OAuth2Client } = await import('google-auth-library');
        const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();

        let user = await User.findOne({ googleId: payload.sub });
        if (!user) {
            user = await User.findOne({ email: payload.email });
            if (user) {
                user.googleId = payload.sub;
                if (!user.avatar) user.avatar = payload.picture;
                await user.save();
            } else {
                user = await User.create({
                    name: payload.name,
                    email: payload.email,
                    googleId: payload.sub,
                    avatar: payload.picture,
                });
                
                // Auto-create a personal workspace
                const wsName = `${payload.name.split(' ')[0]}'s Workspace`;
                const wsSlug = wsName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now().toString(36);
                const workspace = await Workspace.create({
                    name: wsName,
                    slug: wsSlug,
                    owner: user._id,
                    members: [{ user: user._id, role: 'owner' }]
                });
                user.workspaces.push(workspace._id);
                await user.save();
            }
        }

        if (user) {
            await handlePendingInvitations(user);
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
};


// @desc    Register user
// @route   POST /api/auth/register
export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        const user = await User.create({ name, email, password });

        // Auto-create a personal workspace
        const wsName = `${name.split(' ')[0]}'s Workspace`;
        const wsSlug = wsName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now().toString(36);
        const workspace = await Workspace.create({
            name: wsName,
            slug: wsSlug,
            owner: user._id,
            members: [{ user: user._id, role: 'owner' }]
        });
        
        await User.findByIdAndUpdate(user._id, { $push: { workspaces: workspace._id } });

        await handlePendingInvitations(user);

        sendTokenResponse(user, 201, res);
    } catch (err) {
        next(err);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user || !user.password) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
};

// @desc    Logout user
// @route   POST /api/auth/logout
export const logout = async (req, res) => {
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
    });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// @desc    Get current user
// @route   GET /api/auth/me
export const getMe = async (req, res) => {
    const user = await User.findById(req.user._id).populate('workspaces', 'name slug logo');
    res.status(200).json({ success: true, user });
};

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
export const updateProfile = async (req, res, next) => {
    try {
        const { name, email, bio, location, website, github, twitter, linkedin } = req.body;
        
        // Find user and update
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, email, bio, location, website, github, twitter, linkedin },
            { new: true, runValidators: true }
        );

        res.status(200).json({ success: true, user });
    } catch (err) {
        next(err);
    }
};

// @desc    Update user password
// @route   PUT /api/auth/update-password
export const updatePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user._id).select('+password');

        // Check current password
        if (!(await user.matchPassword(currentPassword))) {
            return res.status(401).json({ success: false, message: 'Invalid current password' });
        }

        user.password = newPassword;
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(404).json({ success: false, message: 'No user found with that email' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
        await user.save({ validateBeforeSave: false });

        const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

        await sendEmail({
            to: user.email,
            subject: 'Nexus — Password Reset',
            html: `
                <h2>Password Reset Request</h2>
                <p>Click the link below to reset your password. This link expires in 10 minutes.</p>
                <a href="${resetUrl}" style="background:#f26b24;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;">Reset Password</a>
                <p>If you didn't request this, please ignore this email.</p>
            `,
        });

        res.status(200).json({ success: true, message: 'Reset email sent' });
    } catch (err) {
        next(err);
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
export const resetPassword = async (req, res, next) => {
    try {
        const resetPasswordToken = crypto.createHash('sha256').update(req.body.token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
        }

        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
};

// @desc    Google OAuth callback
// @route   GET /api/auth/google/callback
export const googleCallback = async (req, res) => {
    const user = req.user;
    sendTokenResponse(user, 200, res);
};

// @desc    Update user preferences
// @route   PUT /api/auth/preferences
export const updatePreferences = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        if (req.body.preferences) {
            user.preferences = { ...user.preferences, ...req.body.preferences };
        }
        await user.save();

        res.status(200).json({ success: true, user });
    } catch (err) {
        next(err);
    }
};

// @desc    Revoke all existing sessions
// @route   POST /api/auth/revoke-sessions
export const revokeSessions = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        // Increment version to invalidate all current JWTs globally
        user.sessionVersion += 1;
        await user.save();

        // After revoking, we logout the curent connection
        res.cookie('token', 'none', {
            expires: new Date(Date.now() + 10 * 1000),
            httpOnly: true,
        });

        res.status(200).json({ success: true, message: 'All active sessions aggressively revoked. Please log in again.' });
    } catch (err) {
        next(err);
    }
};
