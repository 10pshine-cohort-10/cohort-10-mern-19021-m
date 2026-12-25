const express = require('express');
const { signup, login, getMe, updateMe, changePassword } = require('../controllers/authController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { signupSchema, loginSchema, updateProfileSchema, changePasswordSchema } = require('../validators/authValidator');

const router = express.Router();

router.post('/signup', validate(signupSchema), signup);
router.post('/login', validate(loginSchema), login);
router.get('/me', auth, getMe);
router.patch('/me', auth, validate(updateProfileSchema), updateMe);
router.patch('/me/password', auth, validate(changePasswordSchema), changePassword);

module.exports = router;