import { HttpResponseInit } from '@azure/functions';

/**
 * Authentication Types
 * 
 * Type definitions for JWT authentication and GitHub OAuth integration.
 */

/**
 * JWT Payload structure for authenticated users
 */
export interface JwtPayload {
    /** User's unique ID (e.g., "github-12345678") */
    sub: string;
    /** User's display name */
    name: string;
    /** Token issuer */
    iss: string;
    /** Issued at timestamp */
    iat: number;
    /** Expiration timestamp */
    exp: number;
}

/**
 * User info extracted from a valid JWT
 */
export interface AuthenticatedUser {
    userId: string;
    name: string;
}

/**
 * GitHub user response structure from GitHub API
 */
export interface GitHubUser {
    id: number;
    login: string;
    name: string | null;
    email: string | null;
    avatar_url: string;
}

/**
 * Result of authentication check
 */
export type AuthResult =
    | { success: true; user: AuthenticatedUser }
    | { success: false; response: HttpResponseInit };

/**
 * Auth error codes returned in API responses
 */
export type AuthErrorCode =
    | 'NO_TOKEN'
    | 'INVALID_FORMAT'
    | 'TOKEN_EXPIRED'
    | 'INVALID_TOKEN';

/**
 * Login request body
 */
export interface LoginRequest {
    githubToken: string;
}

/**
 * Login/refresh response body
 */
export interface AuthResponse {
    token: string;
    user: {
        id: string;
        name: string;
        username?: string;
    };
    expiresIn?: number;
}
