const express = require('express');
const { signup, login, getMe, updateMe } = require('../controllers/authController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { signupSchema, loginSchema, updateProfileSchema } = require('../validators/authValidator');

const router = express.Router();

router.post('/signup', validate(signupSchema), signup);
router.post('/login', validate(loginSchema), login);
router.get('/me', auth, getMe);
router.patch('/me', auth, validate(updateProfileSchema), updateMe);

module.exports = router;