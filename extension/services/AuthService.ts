import * as vscode from 'vscode';
import { AuthState, LoginResponse, RefreshResponse } from '../types/auth';

/**
 * Authentication Service
 * 
 * Handles user authentication using GitHub OAuth (via VS Code built-in)
 * and custom JWT tokens for API access.
 * 
 * Flow:
 * 1. User initiates sign-in
 * 2. VS Code authenticates with GitHub (built-in provider)
 * 3. GitHub token exchanged for our custom JWT via /api/auth/login
 * 4. JWT stored in VS Code SecretStorage for persistence
 * 5. JWT sent with all API requests
 */

export class AuthService {
    private static readonly JWT_SECRET_KEY = 'lexis-skills-jwt';
    private static readonly AUTH_STATE_KEY = 'lexis-skills-auth-state';

    private authState: AuthState | null = null;
    private apiBaseUrl: string;
    private initPromise: Promise<void>;

    constructor(private readonly context: vscode.ExtensionContext) {
        // Get API URL from configuration
        const config = vscode.workspace.getConfiguration('lexisSkills');
        this.apiBaseUrl = config.get<string>('apiBaseUrl', 'http://localhost:7071/api');
        console.log('[AuthService] Constructed with apiBaseUrl:', this.apiBaseUrl);

        // Restore auth state from globalState (metadata only, not JWT)
        // Store the promise so we can await it later
        this.initPromise = this.restoreAuthState();
    }

    /**
     * Check if user is currently authenticated
     */
    isAuthenticated(): boolean {
        const isAuth = this.authState !== null && this.authState.expiresAt > Date.now();
        console.log('[AuthService] isAuthenticated:', isAuth, this.authState ? `expires: ${new Date(this.authState.expiresAt).toISOString()}` : 'no state');
        return isAuth;
    }

    /**
     * Get current user ID (GitHub ID)
     */
    async getUserId(): Promise<string | null> {
        if (this.authState && this.authState.expiresAt > Date.now()) {
            return this.authState.userId;
        }

        // Try to refresh if we have a session
        const refreshed = await this.tryRefreshToken();
        return refreshed ? this.authState?.userId ?? null : null;
    }

    /**
     * Get JWT token for API calls
     */
    async getAuthToken(): Promise<string | null> {
        // Wait for initialization to complete
        await this.initPromise;
        
        console.log('[AuthService] getAuthToken called, hasState:', !!this.authState);
        if (!this.authState) {
            console.log('[AuthService] No auth state, returning null');
            return null;
        }

        // Check if token is about to expire (within 1 hour)
        const oneHour = 60 * 60 * 1000;
        if (this.authState.expiresAt - Date.now() < oneHour) {
            console.log('[AuthService] Token expiring soon, refreshing...');
            await this.tryRefreshToken();
        }

        console.log('[AuthService] Returning token:', this.authState?.jwt ? 'present' : 'null');
        return this.authState?.jwt ?? null;
    }

    /**
     * Get current user's display name
     */
    getUserName(): string | null {
        return this.authState?.name ?? null;
    }

    /**
     * Sign in using GitHub OAuth
     */
    async signIn(): Promise<boolean> {
        try {
            // Use VS Code's built-in GitHub authentication
            const session = await vscode.authentication.getSession(
                'github',
                ['read:user'],
                { createIfNone: true }
            );

            if (!session) {
                vscode.window.showWarningMessage('GitHub sign-in was cancelled');
                return false;
            }

            // Exchange GitHub token for our custom JWT
            const result = await this.exchangeGitHubToken(session.accessToken);

            if (result) {
                vscode.window.showInformationMessage(`Signed in as ${result.name}`);
                return true;
            }

            return false;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(`Sign-in failed: ${message}`);
            console.error('Sign-in error:', error);
            return false;
        }
    }

    /**
     * Sign out and clear all auth state
     */
    async signOut(): Promise<void> {
        this.authState = null;

        // Clear stored JWT
        await this.context.secrets.delete(AuthService.JWT_SECRET_KEY);
        await this.context.globalState.update(AuthService.AUTH_STATE_KEY, undefined);

        vscode.window.showInformationMessage('Signed out successfully');
    }

    /**
     * Exchange GitHub token for our custom JWT
     */
    private async exchangeGitHubToken(githubToken: string): Promise<AuthState | null> {
        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ githubToken }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({ error: `HTTP ${response.status}` })) as { error: string };
                throw new Error(error.error || response.statusText);
            }

            const data = await response.json() as LoginResponse;

            // Store auth state
            this.authState = {
                jwt: data.token,
                userId: data.user.id,
                name: data.user.name,
                expiresAt: Date.now() + (data.expiresIn * 1000),
            };

            // Persist JWT securely
            await this.context.secrets.store(AuthService.JWT_SECRET_KEY, data.token);

            // Persist metadata (not the JWT itself)
            await this.context.globalState.update(AuthService.AUTH_STATE_KEY, {
                userId: this.authState.userId,
                name: this.authState.name,
                expiresAt: this.authState.expiresAt,
            });

            return this.authState;
        } catch (error) {
            console.error('Token exchange error:', error);
            throw error;
        }
    }

    /**
     * Try to refresh the token using the current JWT
     */
    private async tryRefreshToken(): Promise<boolean> {
        const currentJwt = await this.context.secrets.get(AuthService.JWT_SECRET_KEY);
        if (!currentJwt) {
            return false;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${currentJwt}`,
                },
            });

            if (!response.ok) {
                // Token is invalid or expired, clear auth state
                await this.signOut();
                return false;
            }

            const data = await response.json() as RefreshResponse;

            // Update auth state
            this.authState = {
                jwt: data.token,
                userId: data.user.id,
                name: data.user.name,
                expiresAt: Date.now() + (data.expiresIn * 1000),
            };

            // Persist new JWT
            await this.context.secrets.store(AuthService.JWT_SECRET_KEY, data.token);
            await this.context.globalState.update(AuthService.AUTH_STATE_KEY, {
                userId: this.authState.userId,
                name: this.authState.name,
                expiresAt: this.authState.expiresAt,
            });

            return true;
        } catch (error) {
            console.error('Token refresh error:', error);
            return false;
        }
    }

    /**
     * Restore auth state from storage on startup
     */
    private async restoreAuthState(): Promise<void> {
        console.log('[AuthService] Restoring auth state...');
        const storedState = this.context.globalState.get<{
            userId: string;
            name: string;
            expiresAt: number;
        }>(AuthService.AUTH_STATE_KEY);

        if (!storedState) {
            console.log('[AuthService] No stored state found');
            return;
        }

        console.log('[AuthService] Found stored state for:', storedState.userId, 'expires:', new Date(storedState.expiresAt).toISOString());

        // Check if still valid
        if (storedState.expiresAt <= Date.now()) {
            console.log('[AuthService] Token expired, attempting refresh...');
            // Expired, try to refresh
            await this.tryRefreshToken();
            return;
        }

        // Restore JWT from secrets
        const jwt = await this.context.secrets.get(AuthService.JWT_SECRET_KEY);
        if (!jwt) {
            console.log('[AuthService] No JWT in secrets storage');
            return;
        }

        console.log('[AuthService] Auth state restored successfully');
        this.authState = {
            jwt,
            ...storedState,
        };
    }

    /**
     * Initialize auth service (call during extension activation)
     */
    async initialize(): Promise<void> {
        await this.restoreAuthState();
    }
}
