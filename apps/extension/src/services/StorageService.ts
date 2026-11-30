import * as vscode from 'vscode';

/**
 * Storage keys for globalState
 */
const STORAGE_KEYS = {
    FAVORITES: 'skillLibrary.favorites',
    RECENTS: 'skillLibrary.recents',
    SETTINGS: 'skillLibrary.settings'
} as const;

/**
 * Service for persisting data to VS Code globalState
 * 
 * This service wraps globalState operations and provides a clean API
 * for storing user preferences like favorites, recent skills, etc.
 * 
 * In v4 (database), this service can be swapped to use API calls
 * while keeping the same interface - no changes needed in consumers.
 */
export class StorageService {
    constructor(private readonly context: vscode.ExtensionContext) {}

    // ========== Favorites ==========

    /**
     * Get all favorited skill IDs
     */
    getFavorites(): string[] {
        return this.context.globalState.get<string[]>(STORAGE_KEYS.FAVORITES, []);
    }

    /**
     * Toggle a skill's favorite status
     * @returns Updated favorites array
     */
    toggleFavorite(skillId: string): string[] {
        const favorites = this.getFavorites();
        const index = favorites.indexOf(skillId);

        if (index === -1) {
            favorites.push(skillId);
        } else {
            favorites.splice(index, 1);
        }

        this.context.globalState.update(STORAGE_KEYS.FAVORITES, favorites);
        return favorites;
    }

    // ========== Recents ==========

    getRecents(): string[] {
        return this.context.globalState.get<string[]>(STORAGE_KEYS.RECENTS, []);
    }

    /**
     * Add a skill to recents (most recent first, max 10)
     */
    addRecent(skillId: string): string[] {
        const recents = this.getRecents().filter(id => id !== skillId);
        recents.unshift(skillId); // Add to front
        const trimmed = recents.slice(0, 10); // Keep max 10
        this.context.globalState.update(STORAGE_KEYS.RECENTS, trimmed);
        return trimmed;
    }

    // ========== Generic Storage ==========

    /**
     * Get a value from storage
     */
    get<T>(key: string, defaultValue: T): T {
        return this.context.globalState.get<T>(key, defaultValue);
    }

    /**
     * Set a value in storage
     */
    set<T>(key: string, value: T): Thenable<void> {
        return this.context.globalState.update(key, value);
    }

    /**
     * Clear all extension storage (use with caution)
     */
    async clearAll(): Promise<void> {
        await this.context.globalState.update(STORAGE_KEYS.FAVORITES, undefined);
        await this.context.globalState.update(STORAGE_KEYS.RECENTS, undefined);
        await this.context.globalState.update(STORAGE_KEYS.SETTINGS, undefined);
    }
}
