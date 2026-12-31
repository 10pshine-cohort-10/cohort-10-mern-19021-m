const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Note = require('../models/Note');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

/**
 * @typedef {import('../validators/authValidator').SignupInput} SignupInput
 * @typedef {import('../validators/authValidator').LoginInput} LoginInput
 * @typedef {import('../validators/authValidator').UpdateProfileInput} UpdateProfileInput
 * @typedef {import('../validators/authValidator').ChangePasswordInput} ChangePasswordInput
 * @typedef {{ _id: import('mongoose').Types.ObjectId, name: string, email: string }} UserDoc
 * @typedef {{ id: import('mongoose').Types.ObjectId, name: string, email: string }} PublicUser
 * @typedef {{ token: string, user: PublicUser }} AuthResult
 */


const dummyHash = bcrypt.hashSync('dummy-password', 10);

/**
 * @param {UserDoc} user
 * @returns {string}
 */
const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

/**
 * @param {UserDoc} user
 * @returns {PublicUser}
 */
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });

/**
 * @param {SignupInput} input
 * @returns {Promise<AuthResult>}
 */
exports.signup = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError(409, 'Email is already registered');
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed });

  logger.info({ userId: user._id }, 'User signed up');
  return { token: signToken(user), user: publicUser(user) };
};

/**
 * @param {LoginInput} input
 * @returns {Promise<AuthResult>}
 */
exports.login = async ({ email, password }) => {
  const user = await User.findOne({ email });
  const valid = await bcrypt.compare(password, user ? user.password : dummyHash);

  if (!user || !valid) {
    logger.warn('Failed login attempt');
    throw new AppError(401, 'Invalid email or password');
  }

  logger.info({ userId: user._id }, 'User logged in');
  return { token: signToken(user), user: publicUser(user) };
};

/**
 * @param {string} userId
 * @returns {Promise<{ user: PublicUser, notesCount: number }>}
 */
exports.getProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const notesCount = await Note.countDocuments({ user: userId });

  return { user: publicUser(user), notesCount };
};

/**
 * @param {string} userId
 * @param {UpdateProfileInput} input
 * @returns {Promise<{ user: PublicUser }>}
 */
exports.updateProfile = async (userId, { name }) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  user.name = name;
  await user.save();

  logger.info({ userId }, 'Profile updated');
  return { user: publicUser(user) };
};

/**
 * @param {string} userId
 * @param {ChangePasswordInput} input
 * @returns {Promise<{ message: string }>}
 */
exports.changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const valid = await bcrypt.compare(currentPassword, user.password);

  if (!valid) {
    logger.warn({ userId }, 'Failed password change attempt');
    throw new AppError(400, 'Current password is incorrect');
  }

  if (newPassword === currentPassword) {
    throw new AppError(400, 'New password must be different from the current password');
  }

  const hashed = await bcrypt.hash(newPassword, 10);

  const result = await User.updateOne(
    { _id: userId, password: user.password },
    { $set: { password: hashed } }
  );

  if (result.matchedCount === 0) {
    throw new AppError(409, 'Password was changed concurrently, please retry');
  }

  logger.info({ userId }, 'Password changed');
  return { message: 'Password changed successfully' };
};