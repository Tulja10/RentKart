/**
 * OTP Service (Stubs)
 * Generates and verifies OTPs for email/phone verification.
 * Currently uses console.log stubs instead of real SMS/email providers.
 * 
 * To integrate real providers later:
 *   - Replace sendSMS() with Twilio/MSG91
 *   - Replace sendEmail() with SendGrid/NodeMailer
 */
const crypto = require('crypto');
const User = require('../models/User');

/**
 * Generate a 6-digit OTP
 * @returns {string} 6-digit code
 */
const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Send OTP via SMS (STUB — logs to console)
 * @param {string} phone - Phone number
 * @param {string} otp - 6-digit OTP
 */
const sendSMS = async (phone, otp) => {
  // STUB: In production, integrate Twilio, MSG91, etc.
  console.log(`📱 [OTP STUB] SMS to ${phone}: Your RentKart OTP is ${otp}`);
  return true;
};

/**
 * Send OTP via Email (STUB — logs to console)
 * @param {string} email - Email address
 * @param {string} otp - 6-digit OTP
 */
const sendEmailOTP = async (email, otp) => {
  // STUB: In production, integrate SendGrid, NodeMailer, etc.
  console.log(`📧 [OTP STUB] Email to ${email}: Your RentKart verification code is ${otp}`);
  return true;
};

/**
 * Generate and save OTP for a user, then send it
 * @param {string} userId
 * @param {'phone'|'email'} channel
 * @returns {boolean}
 */
const requestOTP = async (userId, channel = 'phone') => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Store hashed OTP
  user.otp = {
    code: otp, // In production, hash this
    expiresAt,
  };
  await user.save();

  // Send via appropriate channel
  if (channel === 'phone' && user.phone) {
    await sendSMS(user.phone, otp);
  } else if (channel === 'email' && user.email) {
    await sendEmailOTP(user.email, otp);
  } else {
    throw new Error(`No ${channel} available for this user`);
  }

  return true;
};

/**
 * Verify an OTP for a user
 * @param {string} userId
 * @param {string} code - The OTP entered by user
 * @param {'phone'|'email'} channel
 * @returns {boolean}
 */
const verifyOTP = async (userId, code, channel = 'phone') => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  if (!user.otp || !user.otp.code) {
    throw new Error('No OTP was requested');
  }

  // Check expiry
  if (new Date() > new Date(user.otp.expiresAt)) {
    user.otp = { code: null, expiresAt: null };
    await user.save();
    throw new Error('OTP has expired. Please request a new one.');
  }

  // Compare
  if (user.otp.code !== code) {
    throw new Error('Invalid OTP');
  }

  // Mark as verified and clear OTP
  if (channel === 'phone') {
    user.phoneVerified = true;
  } else {
    user.emailVerified = true;
  }
  user.otp = { code: null, expiresAt: null };
  await user.save();

  return true;
};

module.exports = {
  generateOTP,
  sendSMS,
  sendEmailOTP,
  requestOTP,
  verifyOTP,
};
