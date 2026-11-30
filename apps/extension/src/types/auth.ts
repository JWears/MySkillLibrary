/**
 * Authentication Types
 * 
 * Type definitions for the extension's authentication service.
 */

/**
 * Stored authentication state
 */
export interface AuthState {
    /** JWT token for API authentication */
    jwt: string;
    /** User's unique ID (e.g., "github-12345678") */
    userId: string;
    /** User's display name */
    name: string;
    /** Token expiration timestamp (ms since epoch) */
    expiresAt: number;
}

/**
 * Callback type for handling 401 Unauthorized responses
 */
export type OnUnauthorizedCallback = () => Promise<void>;

/**
 * API login response
 */
export interface LoginResponse {
    token: string;
    user: {
        id: string;
        name: string;
    };
    expiresIn: number;
}

/**
 * API refresh response
 */
export interface RefreshResponse {
    token: string;
    user: {
        id: string;
        name: string;
    };
    expiresIn: number;
}
