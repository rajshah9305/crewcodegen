import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { storage } from '../storage';
import { verifyAccessToken, extractTokenFromHeader, isUserLocked } from './jwt';
import type { User, AuthenticatedUser } from '@shared/schema';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/**
 * Authentication middleware - verifies JWT and loads user
 */
export async function authenticateToken(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access token is required',
        code: 'TOKEN_MISSING'
      });
    }

    // Verify the JWT token
    const payload = verifyAccessToken(token);
    if (!payload) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired access token',
        code: 'TOKEN_INVALID'
      });
    }

    // Check if session exists and is valid
    const session = await storage.getSessionByToken(token);
    if (!session || session.isRevoked) {
      return res.status(401).json({
        success: false,
        error: 'Session has been revoked or expired',
        code: 'SESSION_INVALID'
      });
    }

    // Load the user from storage
    const user = await storage.getUser(payload.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    // Check if user is active and not locked
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'User account is deactivated',
        code: 'USER_DEACTIVATED'
      });
    }

    if (isUserLocked(user)) {
      return res.status(401).json({
        success: false,
        error: 'User account is temporarily locked due to failed login attempts',
        code: 'USER_LOCKED'
      });
    }

    // Update session last used time
    await storage.updateSessionLastUsed(session.id);

    // Attach authenticated user to request
    req.user = {
      ...user,
      sessionId: session.id
    };

    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal authentication error',
      code: 'AUTH_ERROR'
    });
  }
}

/**
 * Optional authentication middleware - loads user if token is present but doesn't require it
 */
export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return next(); // No token, continue without user
    }

    const payload = verifyAccessToken(token);
    if (!payload) {
      return next(); // Invalid token, continue without user
    }

    const session = await storage.getSessionByToken(token);
    if (!session || session.isRevoked) {
      return next(); // Invalid session, continue without user
    }

    const user = await storage.getUser(payload.userId);
    if (!user || !user.isActive || isUserLocked(user)) {
      return next(); // Invalid user, continue without user
    }

    // Update session and attach user
    await storage.updateSessionLastUsed(session.id);
    req.user = {
      ...user,
      sessionId: session.id
    };

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    next(); // Continue without user on error
  }
}

/**
 * Role-based authorization middleware
 */
export function requireRole(roles: string | string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    next();
  };
}

/**
 * Rate limiting middleware based on user or IP
 */
export function rateLimit(maxRequests: number, windowMs: number) {
  const requests = new Map<string, { count: number; resetTime: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const identifier = req.user?.id || req.ip || 'unknown';
    const now = Date.now();
    const windowStart = Math.floor(now / windowMs) * windowMs;
    const key = `${identifier}:${windowStart}`;

    const record = requests.get(key) || { count: 0, resetTime: windowStart + windowMs };

    if (now > record.resetTime) {
      // Reset window
      record.count = 0;
      record.resetTime = windowStart + windowMs;
    }

    record.count++;
    requests.set(key, record);

    // Clean up old entries
    if (requests.size > 10000) {
      const cutoff = now - windowMs;
      Array.from(requests.entries()).forEach(([k, v]) => {
        if (v.resetTime < cutoff) {
          requests.delete(k);
        }
      });
    }

    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      });
    }

    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': maxRequests.toString(),
      'X-RateLimit-Remaining': Math.max(0, maxRequests - record.count).toString(),
      'X-RateLimit-Reset': Math.ceil(record.resetTime / 1000).toString()
    });

    next();
  };
}

/**
 * Password validation and hashing utilities
 */
export class PasswordManager {
  private static readonly SALT_ROUNDS = 12;

  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  static validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[@$!%*?&]/.test(password)) {
      errors.push('Password must contain at least one special character (@$!%*?&)');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Security headers middleware
 */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Set security headers
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });

  // Only set HSTS in production
  if (process.env.NODE_ENV === 'production') {
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
}