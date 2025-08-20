const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send verification email
const sendVerificationEmail = async (email, name, otp) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Comet Video Editor" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Verify Your Email - Comet',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .logo { color: white; font-size: 28px; font-weight: bold; margin: 0; }
          .content { background: #f8fafc; padding: 40px 30px; border-radius: 0 0 10px 10px; }
          .otp-code { background: #3b82f6; color: white; font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px; text-align: center; border-radius: 8px; margin: 30px 0; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 class="logo">✨ Comet</h1>
          </div>
          <div class="content">
            <h2>Welcome to Comet, ${name}! 🚀</h2>
            <p>Thank you for joining our AI-powered video editing platform. To complete your registration, please verify your email address using the code below:</p>
            
            <div class="otp-code">${otp}</div>
            
            <p>This verification code will expire in <strong>10 minutes</strong>.</p>
            
            <p>If you didn't create an account with Comet, please ignore this email.</p>
            
            <div class="footer">
              <p>Best regards,<br>The Comet Team</p>
              <p><small>This is an automated email. Please do not reply to this message.</small></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  };

  await transporter.sendMail(mailOptions);
};

// Send password reset email
const sendPasswordResetEmail = async (email, name, resetToken) => {
  const transporter = createTransporter();
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;

  const mailOptions = {
    from: `"Comet Video Editor" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Reset Your Password - Comet',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .logo { color: white; font-size: 28px; font-weight: bold; margin: 0; }
          .content { background: #f8fafc; padding: 40px 30px; border-radius: 0 0 10px 10px; }
          .reset-code { background: #ef4444; color: white; font-size: 24px; font-weight: bold; letter-spacing: 4px; padding: 20px; text-align: center; border-radius: 8px; margin: 30px 0; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 class="logo">✨ Comet</h1>
          </div>
          <div class="content">
            <h2>Password Reset Request 🔐</h2>
            <p>Hello ${name},</p>
            <p>We received a request to reset your password for your Comet account. Use the reset code below to create a new password:</p>
            
            <div class="reset-code">${resetToken}</div>
            
            <p>This reset code will expire in <strong>30 minutes</strong>.</p>
            
            <div class="warning">
              <strong>Security Notice:</strong> If you didn't request this password reset, please ignore this email. Your account remains secure.
            </div>
            
            <p>For security reasons, this link can only be used once.</p>
            
            <div class="footer">
              <p>Best regards,<br>The Comet Team</p>
              <p><small>This is an automated email. Please do not reply to this message.</small></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  };

  await transporter.sendMail(mailOptions);
};

// Send welcome email after successful verification
const sendWelcomeEmail = async (email, name) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Comet Video Editor" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Welcome to Comet! 🎬',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Comet</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .logo { color: white; font-size: 28px; font-weight: bold; margin: 0; }
          .content { background: #f8fafc; padding: 40px 30px; border-radius: 0 0 10px 10px; }
          .feature { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #3b82f6; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; text-align: center; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 class="logo">✨ Comet</h1>
          </div>
          <div class="content">
            <h2>Welcome aboard, ${name}! 🎉</h2>
            <p>Your email has been verified and your Comet account is now active. Get ready to transform your videos with the power of AI!</p>
            
            <h3>What you can do with Comet:</h3>
            
            <div class="feature">
              <h4>🤖 AI-Powered Editing</h4>
              <p>Simply describe what you want, and our AI will edit your videos automatically.</p>
            </div>
            
            <div class="feature">
              <h4>🎨 Professional Effects</h4>
              <p>Access cinematic effects, transitions, and color grading tools.</p>
            </div>
            
            <div class="feature">
              <h4>⚡ Lightning Fast</h4>
              <p>Process videos in minutes, not hours, with our cloud infrastructure.</p>
            </div>
            
            <div class="feature">
              <h4>📱 Export Anywhere</h4>
              <p>Download in multiple formats and resolutions, optimized for any platform.</p>
            </div>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Start Creating Videos →</a>
            </div>
            
            <div class="footer">
              <p>Need help getting started? Check out our <a href="${process.env.FRONTEND_URL}/help">Help Center</a> or reply to this email.</p>
              <p>Happy editing!<br>The Comet Team</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail
};
