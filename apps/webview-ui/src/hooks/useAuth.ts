import { useState, useEffect, useCallback } from 'react';
import { ExtensionMessage, AuthStatus } from '../types';
import { vscode } from '../utilities/vscode';

/**
 * Hook for managing authentication state
 * 
 * Provides:
 * - Current auth status (isAuthenticated, userName)
 * - Sign in/out functions
 * - Listens for auth status updates from extension
 */
export function useAuth() {
    const [auth, setAuth] = useState<AuthStatus>({
        isAuthenticated: false,
        userName: undefined,
        userId: undefined
    });

    // Request initial auth status on mount
    useEffect(() => {
        vscode.postMessage({ command: 'requestAuthStatus' });
    }, []);

    // Listen for auth status updates
    useEffect(() => {
        const handleMessage = (event: MessageEvent<ExtensionMessage>) => {
            const message = event.data;

            if (message.command === 'updateAuthStatus') {
                setAuth(message.auth);
            }
        };

        window.addEventListener('message', handleMessage);

        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []);

    /**
     * Initiate sign in flow
     */
    const signIn = useCallback(() => {
        vscode.postMessage({ command: 'signIn' });
    }, []);

    /**
     * Sign out the current user
     */
    const signOut = useCallback(() => {
        vscode.postMessage({ command: 'signOut' });
    }, []);

    return {
        isAuthenticated: auth.isAuthenticated,
        userName: auth.userName,
        userId: auth.userId,
        signIn,
        signOut
    };
}
