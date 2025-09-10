import jwt from 'jsonwebtoken';
import { randomBytes } from 'crypto';
import type { JWTPayload, User } from '@shared/schema';

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-change-in-production';

// Token expiration times
const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d'; // 7 days

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  refreshExpiresAt: Date;
}

/**
 * Generate a pair of access and refresh tokens for a user
 */
export function generateTokenPair(user: User, sessionId: string): TokenPair {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes
  const refreshExpiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    sessionId,
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
    issuer: 'crewcodegen',
    audience: 'crewcodegen-client',
  });

  // Generate a secure random refresh token
  const refreshToken = jwt.sign(
    { 
      ...payload, 
      type: 'refresh',
      random: randomBytes(16).toString('hex') // Add randomness to prevent token reuse
    }, 
    JWT_REFRESH_SECRET, 
    {
      expiresIn: REFRESH_TOKEN_EXPIRY,
      issuer: 'crewcodegen',
      audience: 'crewcodegen-client',
    }
  );

  return {
    accessToken,
    refreshToken,
    expiresAt,
    refreshExpiresAt,
  };
}

/**
 * Verify and decode an access token
 */
export function verifyAccessToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'crewcodegen',
      audience: 'crewcodegen-client',
    }) as JWTPayload;
    
    return decoded;
  } catch (error) {
    console.error('Access token verification failed:', error);
    return null;
  }
}

/**
 * Verify and decode a refresh token
 */
export function verifyRefreshToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET, {
      issuer: 'crewcodegen',
      audience: 'crewcodegen-client',
    }) as JWTPayload;
    
    return decoded;
  } catch (error) {
    console.error('Refresh token verification failed:', error);
    return null;
  }
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  return parts[1];
}

/**
 * Generate a secure session identifier
 */
export function generateSessionId(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Check if a user is locked due to failed login attempts
 */
export function isUserLocked(user: User): boolean {
  if (!user.lockedUntil) {
    return false;
  }
  
  return new Date() < user.lockedUntil;
}

/**
 * Calculate lock duration based on failed attempts
 */
export function calculateLockDuration(failedAttempts: number): number {
  // Progressive lockout: 5 attempts = 15min, 10 attempts = 1hour, 15+ attempts = 24hours
  if (failedAttempts >= 15) {
    return 24 * 60 * 60 * 1000; // 24 hours
  } else if (failedAttempts >= 10) {
    return 60 * 60 * 1000; // 1 hour
  } else if (failedAttempts >= 5) {
    return 15 * 60 * 1000; // 15 minutes
  }
  
  return 0; // No lock
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): { isValid: boolean; errors: string[] } {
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