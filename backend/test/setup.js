process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const logger = require('../utils/logger');

delete process.env.JWT_EXPIRES_IN;

logger.level = 'silent';