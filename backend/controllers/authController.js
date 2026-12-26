const authService = require('../services/authService');

/** @type {import('express').RequestHandler} */
exports.signup = async (req, res, next) => {
  try {
    const result = await authService.signup(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

/** @type {import('express').RequestHandler} */
exports.login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

/** @type {import('express').RequestHandler} */
exports.getMe = async (req, res, next) => {
  try {
    const result = await authService.getProfile(req.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

/** @type {import('express').RequestHandler} */
exports.updateMe = async (req, res, next) => {
  try {
    const result = await authService.updateProfile(req.userId, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

/** @type {import('express').RequestHandler} */
exports.changePassword = async (req, res, next) => {
  try {
    const result = await authService.changePassword(req.userId, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};