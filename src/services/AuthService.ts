import * as vscode from 'vscode';

/**
 * Authentication Service
 * 
 * Handles user authentication and token management.
 * 
 * TODO: Integrate with Azure AD via VS Code's authentication API
 * Currently returns a placeholder user ID for development.
 */
export class AuthService {
    private userId: string | null = null;
    private authToken: string | null = null;

    constructor(private readonly context: vscode.ExtensionContext) {
        // Try to restore from globalState
        this.userId = context.globalState.get('userId', null);
    }

    /**
     * Get current user ID
     * 
     * TODO: Replace with Azure AD user extraction from JWT token
     */
    async getUserId(): Promise<string> {
        if (this.userId) {
            return this.userId;
        }

        // For development: use a generated user ID
        // In production: this would call VS Code's authentication API
        const userId = await this.ensureUserId();
        return userId;
    }

    /**
     * Get authentication token for API calls
     * 
     * TODO: Implement Azure AD token acquisition
     */
    async getAuthToken(): Promise<string | null> {
        // TODO: Use VS Code authentication API
        // const session = await vscode.authentication.getSession('microsoft', ['User.Read'], { createIfNone: true });
        // return session.accessToken;

        return this.authToken;
    }

    /**
     * Sign in user (placeholder)
     * 
     * TODO: Implement Azure AD sign-in flow
     */
    async signIn(): Promise<void> {
        // TODO: Trigger Azure AD authentication
        // const session = await vscode.authentication.getSession('microsoft', ['User.Read'], { createIfNone: true });
        // this.authToken = session.accessToken;
        // this.userId = session.account.id;
        
        vscode.window.showInformationMessage('Authentication not yet implemented - using development mode');
    }

    /**
     * Sign out user
     */
    async signOut(): Promise<void> {
        this.userId = null;
        this.authToken = null;
        await this.context.globalState.update('userId', null);
    }

    /**
     * Ensure a user ID exists (creates one if needed for development)
     */
    private async ensureUserId(): Promise<string> {
        let userId = this.context.globalState.get<string>('userId');

        if (!userId) {
            // Generate a stable user ID for development
            userId = `dev-user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
            await this.context.globalState.update('userId', userId);
        }

        this.userId = userId;
        return userId;
    }
}
