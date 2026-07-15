const crypto = require('crypto');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { User } = require('../models');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/generateToken');

const sendAuthResponse = async (res, user, statusCode, message) => {
  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return ApiResponse.success(res, statusCode, message, {
    user: user.toSafeObject(),
    accessToken,
    refreshToken,
  });
};

// @desc Register a new user (buyer or seller)
// @route POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, businessName, businessDescription } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const allowedRole = role === 'seller' ? 'seller' : 'buyer';

  const user = await User.create({
    name,
    email,
    password,
    role: allowedRole,
    phone,
    businessName: allowedRole === 'seller' ? businessName : undefined,
    businessDescription: allowedRole === 'seller' ? businessDescription : undefined,
  });

  await sendAuthResponse(res, user, 201, 'Registration successful');
});

// @desc Login
// @route POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  if (user.isBlocked) throw new ApiError(403, 'Your account has been blocked. Contact support.');

  await sendAuthResponse(res, user, 200, 'Login successful');
});

// @desc Logout
// @route POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    req.user.refreshToken = '';
    await req.user.save({ validateBeforeSave: false });
  }
  res.clearCookie('refreshToken');
  ApiResponse.success(res, 200, 'Logged out successfully');
});

// @desc Refresh access token
// @route POST /api/auth/refresh
const refresh = asyncHandler(async (req, res) => {
  const token = req.body.refreshToken || req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, 'Refresh token missing');

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw new ApiError(401, 'Refresh token is no longer valid');
  }

  const accessToken = generateAccessToken(user._id, user.role);
  ApiResponse.success(res, 200, 'Token refreshed', { accessToken });
});

// @desc Get current logged-in user
// @route GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  ApiResponse.success(res, 200, 'Current user', { user: req.user.toSafeObject() });
});

// @desc Forgot password - generates reset token
// @route POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });

  // Always respond the same way to avoid leaking which emails exist
  if (!user) {
    return ApiResponse.success(res, 200, 'If that email exists, a reset link has been generated');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
  await user.save({ validateBeforeSave: false });

  // In production this would be emailed. We return it directly since there is no mail service configured.
  ApiResponse.success(res, 200, 'If that email exists, a reset link has been generated', {
    resetToken,
    note: 'No email service is configured; returning token directly for development purposes.',
  });
});

// @desc Reset password using token
// @route POST /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw new ApiError(400, 'Reset token is invalid or has expired');

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  await sendAuthResponse(res, user, 200, 'Password reset successful');
});

module.exports = { register, login, logout, refresh, getMe, forgotPassword, resetPassword };
