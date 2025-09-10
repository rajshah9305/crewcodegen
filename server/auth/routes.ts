import type { Request, Response } from 'express';
import { storage } from '../storage';
import { generateTokenPair, verifyRefreshToken, generateSessionId, calculateLockDuration } from './jwt';
import { PasswordManager } from './middleware';
import { insertUserSchema, loginSchema } from '@shared/schema';
import { ZodError } from 'zod';

/**
 * User Registration Route
 * POST /api/auth/register
 */
export async function register(req: Request, res: Response) {
  try {
    // Validate request body
    const validatedData = insertUserSchema.parse(req.body);

    // Check if user already exists
    const existingUserByEmail = await storage.getUserByEmail(validatedData.email);
    if (existingUserByEmail) {
      return res.status(409).json({
        success: false,
        error: 'A user with this email already exists',
        code: 'EMAIL_EXISTS'
      });
    }

    const existingUserByUsername = await storage.getUserByUsername(validatedData.username);
    if (existingUserByUsername) {
      return res.status(409).json({
        success: false,
        error: 'A user with this username already exists',
        code: 'USERNAME_EXISTS'
      });
    }

    // Validate password strength
    const passwordValidation = PasswordManager.validatePassword(validatedData.password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        error: 'Password does not meet security requirements',
        code: 'WEAK_PASSWORD',
        details: passwordValidation.errors
      });
    }

    // Hash password
    const hashedPassword = await PasswordManager.hashPassword(validatedData.password);

    // Create user
    const user = await storage.createUser({
      ...validatedData,
      password: hashedPassword
    });

    // Generate session and tokens
    const sessionId = generateSessionId();
    const tokens = generateTokenPair(user, sessionId);
    
    // Create session
    const session = await storage.createSession({
      userId: user.id,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      deviceInfo: req.headers['user-agent'],
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      expiresAt: tokens.expiresAt,
      refreshExpiresAt: tokens.refreshExpiresAt,
    });

    // Update user's last login
    await storage.updateUserLastLogin(user.id, req.ip || 'unknown');

    // Remove sensitive data from response
    const { password, twoFactorSecret, ...userResponse } = user;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userResponse,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresAt: tokens.expiresAt.toISOString(),
        sessionId: session.id
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid input data',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Internal server error during registration',
      code: 'REGISTRATION_ERROR'
    });
  }
}

/**
 * User Login Route  
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response) {
  try {
    // Validate request body
    const { email, password, rememberMe } = loginSchema.parse(req.body);

    // Find user by email
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Account has been deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }

    // Check if user is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      const lockTimeRemaining = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 1000 / 60);
      return res.status(423).json({
        success: false,
        error: `Account is temporarily locked due to multiple failed login attempts. Please try again in ${lockTimeRemaining} minutes.`,
        code: 'ACCOUNT_LOCKED',
        lockTimeRemaining
      });
    }

    // Verify password
    const isPasswordValid = await PasswordManager.comparePassword(password, user.password);
    if (!isPasswordValid) {
      // Increment failed login attempts
      await storage.incrementFailedLoginAttempts(user.id);
      
      const newFailedAttempts = (user.failedLoginAttempts || 0) + 1;
      const lockDuration = calculateLockDuration(newFailedAttempts);
      
      if (lockDuration > 0) {
        const lockUntil = new Date(Date.now() + lockDuration);
        await storage.lockUser(user.id, lockUntil);
        
        return res.status(423).json({
          success: false,
          error: 'Too many failed login attempts. Account has been temporarily locked.',
          code: 'ACCOUNT_LOCKED_ATTEMPTS'
        });
      }

      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
        attemptsRemaining: Math.max(0, 5 - newFailedAttempts)
      });
    }

    // Reset failed login attempts on successful login
    await storage.resetFailedLoginAttempts(user.id);

    // Generate session and tokens
    const sessionId = generateSessionId();
    const tokens = generateTokenPair(user, sessionId);
    
    // Create session
    const session = await storage.createSession({
      userId: user.id,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      deviceInfo: req.headers['user-agent'],
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      expiresAt: tokens.expiresAt,
      refreshExpiresAt: tokens.refreshExpiresAt,
    });

    // Update user's last login
    await storage.updateUserLastLogin(user.id, req.ip || 'unknown');

    // Remove sensitive data from response
    const { password: _, twoFactorSecret, ...userResponse } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresAt: tokens.expiresAt.toISOString(),
        sessionId: session.id
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid input data',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Internal server error during login',
      code: 'LOGIN_ERROR'
    });
  }
}

/**
 * Token Refresh Route
 * POST /api/auth/refresh
 */
export async function refresh(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token is required',
        code: 'REFRESH_TOKEN_MISSING'
      });
    }

    // Verify refresh token
    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired refresh token',
        code: 'REFRESH_TOKEN_INVALID'
      });
    }

    // Check if session exists and refresh token matches
    const session = await storage.getSessionByRefreshToken(refreshToken);
    if (!session || session.isRevoked) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token has been revoked or session not found',
        code: 'SESSION_REVOKED'
      });
    }

    // Get user
    const user = await storage.getUser(payload.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'User not found or account deactivated',
        code: 'USER_INVALID'
      });
    }

    // Generate new token pair
    const newSessionId = generateSessionId();
    const tokens = generateTokenPair(user, newSessionId);

    // Revoke old session
    await storage.revokeSession(session.id);

    // Create new session
    const newSession = await storage.createSession({
      userId: user.id,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      deviceInfo: req.headers['user-agent'],
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      expiresAt: tokens.expiresAt,
      refreshExpiresAt: tokens.refreshExpiresAt,
    });

    res.json({
      success: true,
      message: 'Tokens refreshed successfully',
      data: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresAt: tokens.expiresAt.toISOString(),
        sessionId: newSession.id
      }
    });

  } catch (error) {
    console.error('Token refresh error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error during token refresh',
      code: 'REFRESH_ERROR'
    });
  }
}

/**
 * User Logout Route
 * POST /api/auth/logout
 */
export async function logout(req: Request, res: Response) {
  try {
    // If user is authenticated, revoke their session
    if (req.user?.sessionId) {
      await storage.revokeSession(req.user.sessionId);
    }

    // Also handle manual refresh token revocation
    const { refreshToken } = req.body;
    if (refreshToken) {
      const session = await storage.getSessionByRefreshToken(refreshToken);
      if (session) {
        await storage.revokeSession(session.id);
      }
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error during logout',
      code: 'LOGOUT_ERROR'
    });
  }
}

/**
 * Logout All Sessions Route
 * POST /api/auth/logout-all
 */
export async function logoutAll(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    // Revoke all user sessions
    await storage.revokeAllUserSessions(req.user.id);

    res.json({
      success: true,
      message: 'All sessions logged out successfully'
    });

  } catch (error) {
    console.error('Logout all error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error during logout all',
      code: 'LOGOUT_ALL_ERROR'
    });
  }
}

/**
 * Get Current User Route
 * GET /api/auth/me
 */
export async function getCurrentUser(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    // Remove sensitive data from response
    const { password, twoFactorSecret, ...userResponse } = req.user;

    res.json({
      success: true,
      data: {
        user: userResponse
      }
    });

  } catch (error) {
    console.error('Get current user error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      code: 'GET_USER_ERROR'
    });
  }
}