// FREE ALTERNATIVE: Email Logging Service (no SMTP setup needed)
const fs = require('fs').promises;
const path = require('path');

class EmailService {
  constructor() {
    this.emailsDir = path.join(__dirname, '../../data/emails');
    this.ensureEmailDir();
  }

  async ensureEmailDir() {
    try {
      await fs.mkdir(this.emailsDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
  }

  async logEmail(to, subject, htmlContent, textContent = '') {
    const emailLog = {
      to,
      subject,
      htmlContent,
      textContent,
      timestamp: new Date().toISOString(),
      delivered: true // Simulate successful delivery
    };

    const filename = `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.json`;
    const filepath = path.join(this.emailsDir, filename);

    try {
      await fs.writeFile(filepath, JSON.stringify(emailLog, null, 2));
      console.log(`📧 Email logged: ${subject} -> ${to}`);
      console.log(`📄 Email saved to: ${filepath}`);
      
      // Also show OTP in console for easy testing
      if (subject.includes('Verify')) {
        const otpMatch = htmlContent.match(/(\d{6})/);
        if (otpMatch) {
          console.log(`🔑 OTP CODE: ${otpMatch[1]}`);
        }
      }
      
      return { success: true, messageId: filename };
    } catch (error) {
      console.error('❌ Failed to log email:', error);
      return { success: false, error: error.message };
    }
  }

  // Send OTP verification email
  async sendVerificationEmail(email, name, otp) {
    const subject = 'Verify Your Email - Comet Video Editor';
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">Welcome to Comet Video Editor!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for signing up! Please use the following verification code to complete your registration:</p>
        <div style="background: #F3F4F6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
          <h1 style="color: #1F2937; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't create an account, please ignore this email.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #E5E7EB;">
        <p style="color: #6B7280; font-size: 14px;">Best regards,<br>The Comet Team</p>
      </div>
    `;

    return await this.logEmail(email, subject, htmlContent);
  }

  // Send welcome email
  async sendWelcomeEmail(email, name) {
    const subject = 'Welcome to Comet Video Editor!';
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">Welcome aboard, ${name}! 🎬</h2>
        <p>Your email has been verified successfully!</p>
        <p>You can now start creating amazing videos with AI-powered editing.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:3000/dashboard" style="background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Start Creating Videos
          </a>
        </div>
        <p>Questions? Just reply to this email - we're here to help!</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #E5E7EB;">
        <p style="color: #6B7280; font-size: 14px;">Best regards,<br>The Comet Team</p>
      </div>
    `;

    return await this.logEmail(email, subject, htmlContent);
  }

  // Send password reset email
  async sendPasswordResetEmail(email, resetToken, name) {
    const subject = 'Reset Your Password - Comet Video Editor';
    const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`;
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">Password Reset Request</h2>
        <p>Hi ${name},</p>
        <p>We received a request to reset your password. Click the button below to create a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #EF4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>If you didn't request this, please ignore this email. Your password won't be changed.</p>
        <p>This link will expire in 1 hour for security.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #E5E7EB;">
        <p style="color: #6B7280; font-size: 14px;">Best regards,<br>The Comet Team</p>
      </div>
    `;

    return await this.logEmail(email, subject, htmlContent);
  }

  // Get all logged emails (for testing)
  async getLoggedEmails(limit = 10) {
    try {
      const files = await fs.readdir(this.emailsDir);
      const emailFiles = files.filter(file => file.endsWith('.json')).slice(0, limit);
      
      const emails = [];
      for (const file of emailFiles) {
        const content = await fs.readFile(path.join(this.emailsDir, file), 'utf8');
        emails.push(JSON.parse(content));
      }
      
      return emails.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    } catch (error) {
      console.error('❌ Failed to get logged emails:', error);
      return [];
    }
  }
}

const emailService = new EmailService();

module.exports = {
  sendVerificationEmail: emailService.sendVerificationEmail.bind(emailService),
  sendWelcomeEmail: emailService.sendWelcomeEmail.bind(emailService),
  sendPasswordResetEmail: emailService.sendPasswordResetEmail.bind(emailService),
  getLoggedEmails: emailService.getLoggedEmails.bind(emailService)
};
