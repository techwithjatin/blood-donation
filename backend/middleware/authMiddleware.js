import prisma from '../config/prisma.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Protect middleware: Ensures request has a valid Bearer JWT token
 */
export const protect = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: No authentication token provided',
      });
    }

    // Verify token
    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: Invalid or expired token',
      });
    }

    // Lookup user in DB
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        donorProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists',
      });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact administration.',
      });
    }

    // Exclude password from attached user object
    const { password, ...userWithoutPassword } = user;
    req.user = userWithoutPassword;
    next();
  } catch (error) {
    console.error('Auth protect error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Not authorized: Token verification failed',
    });
  }
};

/**
 * Role-based authorization middleware
 * @param  {...string} roles - e.g. 'ADMIN', 'DONOR', 'REQUESTER'
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to [${roles.join(', ')}] roles only`,
      });
    }
    next();
  };
};

