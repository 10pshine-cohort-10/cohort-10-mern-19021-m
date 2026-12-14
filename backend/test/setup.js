process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const logger = require('../utils/logger');

logger.level = 'silent';