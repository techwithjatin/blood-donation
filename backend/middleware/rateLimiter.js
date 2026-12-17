import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for authentication routes (login / register)
 * Limits to 100 requests per 15 minutes per IP to mitigate brute force
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

