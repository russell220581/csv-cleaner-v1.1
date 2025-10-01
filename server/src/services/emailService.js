import nodemailer from 'nodemailer';
import config from '../config/index.js';

// Create a reusable transporter object using the configuration from our config file
const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  auth: {
    user: config.email.username,
    pass: config.email.password,
  },
});

/**
 * Sends an email using the pre-configured transporter.
 * @param {object} options - Email options.
 * @param {string} options.to - The recipient's email address.
 * @param {string} options.subject - The subject line of the email.
 * @param {string} options.text - The plain text body of the email.
 * @param {string} [options.html] - The HTML body of the email (optional).
 */
const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: config.email.from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
  } catch (error) {
    console.error('Error sending email:', error);
    // In a real production app, you might want to integrate with a more robust
    // error tracking service here (e.g., Sentry).
    throw new Error('Email could not be sent.');
  }
};

/**
 * Sends a verification email to a new user.
 * @param {string} email - The user's email address.
 * @param {string} token - The verification token.
 */
export const sendVerificationEmail = async (email, token) => {
  // In a real app, the verification URL would point to your frontend application
  const verificationUrl = `http://localhost:3000/verify-email?token=${token}`;

  const message = `Welcome to CSV Cleaner! Please click the link below to verify your email address:\n\n${verificationUrl}\n\nThis link will expire in 15 minutes.`;

  await sendEmail({
    to: email,
    subject: 'CSV Cleaner - Verify Your Email Address',
    text: message,
  });
};

/**
 * Sends a password reset email to a user.
 * @param {string} email - The user's email address.
 * @param {string} token - The password reset token.
 */
export const sendPasswordResetEmail = async (email, token) => {
  // In a real app, the reset URL would point to your frontend application
  const resetUrl = `http://localhost:3000/reset-password?token=${token}`;

  const message = `You requested a password reset. Please click the link below to set a new password:\n\n${resetUrl}\n\nThis link will expire in 15 minutes.`;

  await sendEmail({
    to: email,
    subject: 'CSV Cleaner - Password Reset Request',
    text: message,
  });
};
