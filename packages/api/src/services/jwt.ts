import jwt from 'jsonwebtoken';
import { JwtPayload, AuthenticatedUser } from '../types/auth.js';

// Re-export types for convenience
export type { JwtPayload, AuthenticatedUser };

/**
 * JWT Service
 * 
 * Handles JSON Web Token creation and verification for authentication.
 * 
 * Security considerations:
 * - JWT_SECRET must be a strong, random string (min 32 chars)
 * - Tokens expire after 7 days by default
 * - Always validate tokens server-side
 */

// Configuration
const JWT_ISSUER = 'lexis-skills-api';
const TOKEN_EXPIRY = '7d'; // 7 days

/**
 * Get JWT secret from environment
 * @throws Error if JWT_SECRET is not configured
 */
function getSecret(): string {
    const secret = process.env.JWT_SECRET;
    
    if (!secret) {
        throw new Error('JWT_SECRET environment variable is not configured');
    }
    
    if (secret.length < 32) {
        throw new Error('JWT_SECRET must be at least 32 characters long');
    }
    
    return secret;
}

/**
 * Create a signed JWT for an authenticated user
 * 
 * @param userId - Unique user identifier (e.g., "github-12345678")
 * @param name - User's display name
 * @returns Signed JWT string
 */
export function signToken(userId: string, name: string): string {
    const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
        sub: userId,
        name,
        iss: JWT_ISSUER,
    };

    return jwt.sign(payload, getSecret(), {
        expiresIn: TOKEN_EXPIRY,
    });
}

/**
 * Verify and decode a JWT
 * 
 * @param token - JWT string to verify
 * @returns Authenticated user info if valid
 * @throws Error if token is invalid, expired, or malformed
 */
export function verifyToken(token: string): AuthenticatedUser {
    try {
        const decoded = jwt.verify(token, getSecret(), {
            issuer: JWT_ISSUER,
        }) as JwtPayload;

        return {
            userId: decoded.sub,
            name: decoded.name,
        };
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            throw new Error('Token has expired');
        }
        if (error instanceof jwt.JsonWebTokenError) {
            throw new Error('Invalid token');
        }
        throw error;
    }
}

/**
 * Decode a JWT without verification (for debugging/logging)
 * WARNING: Do not use this to authenticate users!
 * 
 * @param token - JWT string to decode
 * @returns Decoded payload or null if malformed
 */
export function decodeToken(token: string): JwtPayload | null {
    try {
        return jwt.decode(token) as JwtPayload | null;
    } catch {
        return null;
    }
}
