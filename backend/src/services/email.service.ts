import nodemailer from 'nodemailer';

export class EmailService {
    private transporter: nodemailer.Transporter;

    constructor() {
        // Resend recommends port 465 (SSL)
        const smtpPort = parseInt(process.env.SMTP_PORT || '465');

        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.resend.com',
            port: smtpPort,
            secure: smtpPort === 465, // Use SSL for port 465
            auth: {
                user: process.env.SMTP_USER || 'resend',
                pass: process.env.SMTP_PASS,
            },
            // Add timeouts to fail fast and debug
            connectionTimeout: 10000, // 10 seconds
            socketTimeout: 10000,     // 10 seconds
        });
    }

    async sendPasswordResetEmail(to: string, resetCode: string, userName: string) {
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@familytree.com',
            to,
            subject: 'Password Reset Code - Family Tree',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">Password Reset Request</h2>
                    <p>Hi ${userName},</p>
                    <p>You requested to reset your password. Use the code below to reset your password:</p>
                    <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
                        <h1 style="color: #7262FF; letter-spacing: 5px; margin: 0;">${resetCode}</h1>
                    </div>
                    <p><strong>This code will expire in 15 minutes.</strong></p>
                    <p>If you didn't request this, please ignore this email.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="color: #999; font-size: 12px;">Family Tree App</p>
                </div>
            `,
            text: `Hi ${userName},\n\nYou requested to reset your password. Use this code: ${resetCode}\n\nThis code will expire in 15 minutes.\n\nIf you didn't request this, please ignore this email.`,
        };

        await this.transporter.sendMail(mailOptions);
    }

    async verifyConnection() {
        try {
            await this.transporter.verify();
            console.log('✅ Email service is ready');
            return true;
        } catch (error) {
            console.error('❌ Email service error:', error);
            return false;
        }
    }
}
