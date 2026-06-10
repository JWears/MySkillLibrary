import { HttpRequest, HttpResponseInit } from '@azure/functions';
import { verifyToken } from '../services/jwt.js';
import { AuthenticatedUser, AuthResult } from '../types/auth.js';

// Re-export for convenience
export type { AuthResult };

/**
 * Authentication Middleware
 * 
 * Provides functions to authenticate requests and protect routes.
 * 
 * Usage:
 * ```typescript
 * export async function protectedHandler(request: HttpRequest, context: InvocationContext) {
 *     const authResult = await authenticateRequest(request);
 *     if (!authResult.success) {
 *         return authResult.response;
 *     }
 *     
 *     const user = authResult.user;
 *     // ... rest of handler
 * }
 * ```
 */

/**
 * Authenticate a request by validating the JWT token
 * 
 * @param request - HTTP request to authenticate
 * @returns AuthResult with user info if valid, or error response if invalid
 */
export function authenticateRequest(request: HttpRequest): AuthResult {
    const authHeader = request.headers.get('authorization');
    
    // Check for Authorization header
    if (!authHeader) {
        return {
            success: false,
            response: {
                status: 401,
                jsonBody: { 
                    error: 'Authentication required',
                    code: 'NO_TOKEN'
                }
            }
        };
    }

    // Check for Bearer token format
    if (!authHeader.startsWith('Bearer ')) {
        return {
            success: false,
            response: {
                status: 401,
                jsonBody: { 
                    error: 'Invalid authorization format. Use: Bearer <token>',
                    code: 'INVALID_FORMAT'
                }
            }
        };
    }

    const token = authHeader.slice(7);

    try {
        const user = verifyToken(token);
        return { success: true, user };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Invalid token';
        
        return {
            success: false,
            response: {
                status: 401,
                jsonBody: { 
                    error: message,
                    code: message.includes('expired') ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN'
                }
            }
        };
    }
}

/**
 * Get authenticated user from request, or null if not authenticated
 * 
 * Useful for endpoints that work for both authenticated and anonymous users
 * 
 * @param request - HTTP request
 * @returns User info if authenticated, null otherwise
 */
export function getAuthenticatedUser(request: HttpRequest): AuthenticatedUser | null {
    const result = authenticateRequest(request);
    return result.success ? result.user : null;
}

/**
 * Get user ID from request
 * 
 * For authenticated users: returns their JWT user ID
 * For anonymous users: returns header value or 'anonymous'
 * 
 * This is a bridge function during migration to full auth.
 * Once auth is fully deployed, anonymous access should be removed.
 * 
 * @param request - HTTP request
 * @returns User ID string
 */
export function getUserIdFromRequest(request: HttpRequest): string {
    // First, try to get from JWT
    const result = authenticateRequest(request);
    if (result.success) {
        return result.user.userId;
    }

    return 'anonymous';
}

/**
 * Create a standardized unauthorized response
 */
export function unauthorizedResponse(message: string = 'Unauthorized'): HttpResponseInit {
    return {
        status: 401,
        jsonBody: { error: message }
    };
}

/**
 * Create a standardized forbidden response
 */
export function forbiddenResponse(message: string = 'Forbidden'): HttpResponseInit {
    return {
        status: 403,
        jsonBody: { error: message }
    };
}
