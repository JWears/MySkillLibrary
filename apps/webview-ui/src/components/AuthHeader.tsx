import { VSCodeButton, VSCodeLink } from '@vscode/webview-ui-toolkit/react';

/**
 * Props for AuthHeader component
 */
interface AuthHeaderProps {
    /** Whether the user is authenticated */
    isAuthenticated: boolean;
    /** User's display name (when authenticated) */
    userName?: string;
    /** Callback to initiate sign in */
    onSignIn: () => void;
    /** Callback to sign out */
    onSignOut: () => void;
}

/**
 * Auth header component displayed at the top of the sidebar
 * 
 * Shows either:
 * - GitHub sign-in button (when not authenticated)
 * - User name + sign out link (when authenticated)
 */
export const AuthHeader = ({
    isAuthenticated,
    userName,
    onSignIn,
    onSignOut
}: AuthHeaderProps) => {
    if (isAuthenticated && userName) {
        return (
            <div className="auth-header auth-header--signed-in">
                <div className="auth-user">
                    <span className="codicon codicon-account" />
                    <span className="auth-user-name">{userName}</span>
                </div>
                <VSCodeLink onClick={onSignOut} className="auth-signout-link">
                    Sign out
                </VSCodeLink>
            </div>
        );
    }

    return (
        <div className="auth-header auth-header--signed-out">
            <VSCodeButton 
                onClick={onSignIn}
                className="github-signin-btn"
            >
                <span className="codicon codicon-github" />
                <p className="github-signin-text"> Sign in with GitHub </p>
            </VSCodeButton>
        </div>
    );
};
