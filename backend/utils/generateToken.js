import jwt from 'jsonwebtoken';

const generateToken = (userId, sessionVersion = 0) => {
    return jwt.sign({ id: userId, sessionVersion }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

export const sendTokenResponse = (user, statusCode, res) => {
    const token = generateToken(user._id, user.sessionVersion);

    const cookieOptions = {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    };

    res.status(statusCode).cookie('token', token, cookieOptions).json({
        success: true,
        token,
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            role: user.role,
            workspaces: user.workspaces,
        },
    });
};

export default generateToken;
