import { Resend } from 'resend';

export class EmailService {
    private resend: Resend;

    constructor() {
        // Initialize Resend with API Key (stored in SMTP_PASS in your env)
        const apiKey = process.env.SMTP_PASS || process.env.RESEND_API_KEY;
        if (!apiKey) {
            console.error('❌ Resend API Key missing! Please check SMTP_PASS in .env');
        }
        this.resend = new Resend(apiKey);
    }

    async sendPasswordResetEmail(to: string, resetCode: string, userName: string) {
        // Use configured 'from' address or fallback to Resend's testing domain
        // IMPORTANT: If 'EMAIL_FROM' domain is not verified in Resend dashboard, sending will fail (403).
        // For testing, use 'onboarding@resend.dev' works if sending to your own email.
        const emailFrom = process.env.EMAIL_FROM || 'onboarding@resend.dev';

        try {
            const { data, error } = await this.resend.emails.send({
                from: emailFrom,
                to: [to], // Resend expects an array
                subject: 'Mã xác thực & Đặt lại mật khẩu - Family Tree',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                        <div style="background: linear-gradient(90deg, #6366f1, #a855f7); padding: 2px;"></div>
                        <div style="padding: 20px; border: 1px solid #eee; border-top: none;">
                            <h2 style="color: #4f46e5;">Yêu cầu đặt lại mật khẩu</h2>
                            <p>Xin chào <strong>${userName}</strong>,</p>
                            <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản Family Tree. Đây là mã xác thực của bạn:</p>
                            
                            <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
                                <h1 style="color: #7e22ce; letter-spacing: 8px; margin: 0; font-family: monospace;">${resetCode}</h1>
                            </div>
                            
                            <p style="color: #666; font-size: 14px;">⚠️ Mã này sẽ hết hạn sau <strong>15 phút</strong>.</p>
                            <p style="color: #666; font-size: 14px;">Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
                            
                            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                            <p style="color: #999; font-size: 12px; text-align: center;">RiO's Journey - Family Tree App</p>
                        </div>
                    </div>
                `
            });

            if (error) {
                console.error('❌ Resend API Error:', error);
                throw new Error(error.message);
            }

            console.log('✅ Email sent successfully via Resend API:', data?.id);
        } catch (error: any) {
            console.error('❌ Failed to send email via Resend:', error.message);
            throw error;
        }
    }

    async verifyConnection() {
        // Resend API doesn't have a 'verify' method like SMTP, 
        // but getting here means the SDK is initialized.
        if (!this.resend) return false;
        return true;
    }
}
