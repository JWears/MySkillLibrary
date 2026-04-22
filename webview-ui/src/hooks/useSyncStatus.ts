import { useState, useEffect } from 'react';
import { ExtensionMessage } from '../types';

export type SyncStatus = 'syncing' | 'synced' | 'error' | 'idle';

/**
 * Hook for managing sync status with backend API
 * 
 * Listens for syncStatusChanged messages from the extension
 * and maintains the current sync state.
 */
export function useSyncStatus() {
    const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');

    useEffect(() => {
        // Message handler for receiving sync status updates
        const handleMessage = (event: MessageEvent<ExtensionMessage>) => {
            const message = event.data;

            if (message.command === 'syncStatusChanged') {
                setSyncStatus(message.status);
                
                // Auto-reset to idle after 3 seconds if synced
                if (message.status === 'synced') {
                    setTimeout(() => setSyncStatus('idle'), 3000);
                }
                
                // Auto-reset to idle after 5 seconds if error
                if (message.status === 'error') {
                    setTimeout(() => setSyncStatus('idle'), 5000);
                }
            }
        };

        // Subscribe to messages
        window.addEventListener('message', handleMessage);

        // Cleanup
        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []);

    return { syncStatus };
}
