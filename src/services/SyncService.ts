import * as vscode from 'vscode';
import { ApiService } from './ApiService';
import { AuthService } from './AuthService';
import { PersonalSkillsService } from './PersonalSkillsService';

/**
 * Service for syncing pending changes with the API backend
 * 
 * v4 Architecture:
 * - Runs periodic background sync when online
 * - Processes queued changes (create/update/delete)
 * - Updates sync status for skills
 * - Notifies webview of sync progress
 * - Uses JWT tokens for authentication
 */
export class SyncService implements vscode.Disposable {
    private syncInterval: NodeJS.Timeout | undefined;
    private isSyncing = false;
    private readonly SYNC_INTERVAL_MS = 30000; // 30 seconds

    constructor(
        private readonly apiService: ApiService,
        private readonly authService: AuthService,
        private readonly personalSkillsService: PersonalSkillsService,
        private readonly onSyncStatusChanged?: (status: 'syncing' | 'synced' | 'error') => void
    ) {
        // Setup 401 handler to trigger re-authentication
        this.apiService.setOnUnauthorized(async () => {
            console.log('Received 401 - attempting to re-authenticate...');
            const success = await this.authService.signIn();
            if (success) {
                // Update token on ApiService
                const token = await this.authService.getAuthToken();
                this.apiService.setAuthToken(token);
            }
        });

        // Start periodic sync
        this.startPeriodicSync();
    }

    /**
     * Start periodic background sync
     */
    private startPeriodicSync(): void {
        this.syncInterval = setInterval(() => {
            void this.syncPendingChanges();
        }, this.SYNC_INTERVAL_MS);
    }

    /**
     * Manually trigger a sync (e.g., when user clicks refresh)
     */
    async syncNow(): Promise<void> {
        await this.syncPendingChanges();
    }

    /**
     * Ensure the API service has a valid auth token
     */
    private async ensureAuthToken(): Promise<boolean> {
        const token = await this.authService.getAuthToken();
        if (token) {
            this.apiService.setAuthToken(token);
            return true;
        }
        
        // Try to sign in if not authenticated
        if (!this.authService.isAuthenticated()) {
            const success = await this.authService.signIn();
            if (success) {
                const newToken = await this.authService.getAuthToken();
                this.apiService.setAuthToken(newToken);
                return true;
            }
        }
        
        return false;
    }

    /**
     * Sync all pending changes with the API
     */
    async syncPendingChanges(): Promise<void> {
        if (this.isSyncing) {
            console.log('Sync already in progress, skipping...');
            return;
        }

        // Check if online
        const isOnline = await this.apiService.checkOnline();
        if (!isOnline) {
            console.log('Offline, skipping sync');
            return;
        }

        // Ensure we have a valid auth token
        const hasAuth = await this.ensureAuthToken();
        if (!hasAuth) {
            console.log('Not authenticated, skipping sync');
            return;
        }

        this.isSyncing = true;
        this.onSyncStatusChanged?.('syncing');

        try {
            const pendingChanges = this.personalSkillsService.getPendingChanges();

            if (pendingChanges.length === 0) {
                console.log('No pending changes to sync');
                this.onSyncStatusChanged?.('synced');
                return;
            }

            console.log(`Syncing ${pendingChanges.length} pending changes...`);

            // Process each pending change
            for (const change of pendingChanges) {
                try {
                    switch (change.type) {
                        case 'create':
                            if (change.data) {
                                await this.apiService.post('/skills', change.data);
                                console.log('Synced created skill:', change.data);
                            }
                            break;

                        case 'update':
                            if (change.skillId && change.data) {
                                await this.apiService.put(`/skills/${change.skillId}`, change.data);
                                console.log('Synced updated skill:', change.skillId);
                            }
                            break;

                        case 'delete':
                            if (change.skillId) {
                                await this.apiService.delete(`/skills/${change.skillId}`);
                                console.log('Synced deleted skill:', change.skillId);
                            }
                            break;
                    }
                } catch (error) {
                    console.error('Failed to sync change:', change, error);
                    // Continue with other changes even if one fails
                }
            }

            // Clear pending changes after successful sync
            await this.personalSkillsService.clearPendingChanges();

            // Refresh skills list from API to get updated sync status
            await this.personalSkillsService.getAll();

            this.onSyncStatusChanged?.('synced');
            console.log('Sync completed successfully');

        } catch (error) {
            console.error('Sync failed:', error);
            this.onSyncStatusChanged?.('error');
        } finally {
            this.isSyncing = false;
        }
    }

    /**
     * Stop periodic sync
     */
    dispose(): void {
        if (this.syncInterval) {
            clearInterval(this.syncInterval);
            this.syncInterval = undefined;
        }
    }
}
