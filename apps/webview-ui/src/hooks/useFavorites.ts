import { useState, useEffect, useCallback } from 'react';
import { vscode } from '../utilities/vscode';
import { ExtensionMessage } from '../types';

/**
 * Custom hook for managing favorites
 * 
 * Handles:
 * - Loading favorites from extension storage
 * - Toggling favorite status (with optimistic updates)
 * - Filtering to show favorites only
 * 
 * Uses the same pattern as useSkills - communicates with
 * extension via postMessage for persistence.
 */
export function useFavorites() {
    // Favorites are stored as skill IDs (filenames)
    const [favorites, setFavorites] = useState<string[]>([]);
    
    // UI state for filtering
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

    /**
     * Toggle a skill's favorite status
     * Uses optimistic update - updates UI immediately, then syncs
     */
    const toggleFavorite = useCallback((skillId: string) => {
        // Optimistic update - update local state immediately
        setFavorites(prev => {
            if (prev.includes(skillId)) {
                return prev.filter(id => id !== skillId);
            }
            return [...prev, skillId];
        });

        // Sync to extension for persistence
        vscode.postMessage({ command: 'toggleFavorite', skillId });
    }, []);

    /**
     * Check if a skill is favorited
     */
    const isFavorite = useCallback((skillId: string): boolean => {
        return favorites.includes(skillId);
    }, [favorites]);

    /**
     * Toggle the favorites-only filter
     */
    const toggleFavoritesFilter = useCallback(() => {
        setShowFavoritesOnly(prev => !prev);
    }, []);

    // Listen for favorites updates from extension
    useEffect(() => {
        const handleMessage = (event: MessageEvent<ExtensionMessage>) => {
            if (event.data.command === 'updateFavorites') {
                setFavorites(event.data.favorites);
            }
        };

        window.addEventListener('message', handleMessage);

        // Request initial favorites from extension
        vscode.postMessage({ command: 'requestFavorites' });

        return () => window.removeEventListener('message', handleMessage);
    }, []);

    return {
        favorites,
        showFavoritesOnly,
        setShowFavoritesOnly,
        toggleFavorite,
        toggleFavoritesFilter,
        isFavorite
    };
}
