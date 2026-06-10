import { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { signToken, verifyToken } from '../services/jwt.js';
import { getCosmosService } from '../services/cosmos.js';
import { GitHubUser, LoginRequest } from '../types/auth.js';

/**
 * Authentication Handlers
 * 
 * Handles user authentication via GitHub OAuth tokens.
 * 
 * Flow:
 * 1. Extension gets GitHub token via VS Code auth
 * 2. Extension sends GitHub token to /api/auth/login
 * 3. API validates token with GitHub
 * 4. API creates/updates user in database
 * 5. API issues our own JWT
 * 6. Extension uses our JWT for subsequent requests
 */

/**
 * POST /api/auth/login
 * 
 * Exchange a GitHub access token for a Lexis Skills JWT.
 * 
 * Request body: { githubToken: string }
 * Response: { token: string, user: { id, name } }
 */
export async function login(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const body = await request.json() as LoginRequest;

        if (!body.githubToken) {
            return {
                status: 400,
                jsonBody: { error: 'GitHub token is required' }
            };
        }

        // Validate the GitHub token by calling GitHub API
        const githubUser = await validateGitHubToken(body.githubToken);

        if (!githubUser) {
            return {
                status: 401,
                jsonBody: { error: 'Invalid GitHub token' }
            };
        }

        // Create our own JWT
        const userId = `github-${githubUser.id}`;
        const name = githubUser.name || githubUser.login;
        const token = signToken(userId, name);

        // Create or update user in database
        const cosmos = getCosmosService();
        await cosmos.createOrUpdateUser(userId, {
            name,
            email: githubUser.email || undefined
        });

        context.log(`User authenticated: ${userId} (${name})`);

        // Token expires in 7 days (in seconds)
        const expiresIn = 7 * 24 * 60 * 60;

        return {
            status: 200,
            jsonBody: {
                token,
                user: {
                    id: userId,
                    name,
                    username: githubUser.login
                },
                expiresIn
            }
        };
    } catch (error) {
        context.error('Authentication error:', error);
        return {
            status: 500,
            jsonBody: { error: 'Authentication failed' }
        };
    }
}

/**
 * GET /api/auth/me
 * 
 * Get current user info from JWT.
 * Useful for checking if token is still valid.
 */
export async function me(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    // This will be implemented with the auth middleware
    // For now, return info based on the JWT
    
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader?.startsWith('Bearer ')) {
        return {
            status: 401,
            jsonBody: { error: 'No token provided' }
        };
    }

    try {
        const token = authHeader.slice(7);
        const user = verifyToken(token);

        return {
            status: 200,
            jsonBody: { user }
        };
    } catch (error) {
        return {
            status: 401,
            jsonBody: { error: 'Invalid or expired token' }
        };
    }
}

/**
 * POST /api/auth/refresh
 * 
 * Refresh an existing JWT (get a new one with extended expiry).
 * Requires a valid (but possibly near-expiry) token.
 */
export async function refresh(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader?.startsWith('Bearer ')) {
        return {
            status: 401,
            jsonBody: { error: 'No token provided' }
        };
    }

    try {
        const oldToken = authHeader.slice(7);
        const user = verifyToken(oldToken);

        // Issue a fresh token
        const newToken = signToken(user.userId, user.name);

        context.log(`Token refreshed for: ${user.userId}`);

        // Token expires in 7 days (in seconds)
        const expiresIn = 7 * 24 * 60 * 60;

        return {
            status: 200,
            jsonBody: {
                token: newToken,
                user,
                expiresIn
            }
        };
    } catch (error) {
        return {
            status: 401,
            jsonBody: { error: 'Invalid or expired token - please re-authenticate' }
        };
    }
}

/**
 * Validate a GitHub access token by calling GitHub's API
 * 
 * @param token - GitHub OAuth access token
 * @returns GitHub user info if valid, null if invalid
 */
async function validateGitHubToken(token: string): Promise<GitHubUser | null> {
    try {
        const response = await fetch('https://api.github.com/user', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github.v3+json',
                'User-Agent': 'LexisSkillsAPI/1.0'
            }
        });

        if (!response.ok) {
            return null;
        }

        return await response.json() as GitHubUser;
    } catch {
        return null;
    }
}

export const authHandlers = {
    login,
    me,
    refresh
};
