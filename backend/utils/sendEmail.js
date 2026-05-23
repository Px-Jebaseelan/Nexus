import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, html }) => {
    try {
        // Validate email configuration
        if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.warn('Email configuration is incomplete. Email sending skipped.');
            return { success: false, message: 'Email service not configured' };
        }

        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: Number(process.env.EMAIL_PORT) || 587,
            secure: process.env.EMAIL_SECURE === 'true' || false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        // Verify connection before sending
        await transporter.verify();

        await transporter.sendMail({
            from: `"Nexus" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });

        console.log(`Email sent successfully to ${to}`);
        return { success: true, message: 'Email sent successfully' };
    } catch (err) {
        console.error('Error sending email:', err.message);
        throw err;
    }
};

export default sendEmail;
