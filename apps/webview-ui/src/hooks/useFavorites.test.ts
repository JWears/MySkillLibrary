import { renderHook, act, waitFor } from '@testing-library/react';
import { useFavorites } from './useFavorites';
import { mockVsCodeApi } from './../test/setup';

describe('useFavorites', () => {
    it('starts empty and requests favorites on mount', () => {
        const { result } = renderHook(() => useFavorites());
        expect(result.current.favorites).toEqual([]);
        expect(result.current.showFavoritesOnly).toBe(false);
        expect(mockVsCodeApi.postMessage).toHaveBeenCalledWith({ command: 'requestFavorites' });
    });

    it('updates favorites when message received', async () => {
        const { result } = renderHook(() => useFavorites());

        act(() => {
            window.dispatchEvent(new MessageEvent('message', {
                data: { command: 'updateFavorites', favorites: ['skill-1', 'skill-2'] }
            }));
        });

        await waitFor(() => {
            expect(result.current.favorites).toEqual(['skill-1', 'skill-2']);
            expect(result.current.isFavorite('skill-1')).toBe(true);
            expect(result.current.isFavorite('unknown')).toBe(false);
        });
    });

    it('toggleFavorite adds/removes optimistically and posts message', async () => {
        const { result } = renderHook(() => useFavorites());

        // Add
        act(() => result.current.toggleFavorite('new-skill'));
        expect(result.current.favorites).toContain('new-skill');
        expect(mockVsCodeApi.postMessage).toHaveBeenCalledWith({ command: 'toggleFavorite', skillId: 'new-skill' });

        // Remove
        act(() => result.current.toggleFavorite('new-skill'));
        expect(result.current.favorites).not.toContain('new-skill');
    });

    it('toggleFavoritesFilter toggles showFavoritesOnly', () => {
        const { result } = renderHook(() => useFavorites());

        act(() => result.current.toggleFavoritesFilter());
        expect(result.current.showFavoritesOnly).toBe(true);

        act(() => result.current.toggleFavoritesFilter());
        expect(result.current.showFavoritesOnly).toBe(false);
    });

    it('cleans up event listener on unmount', () => {
        const spy = vi.spyOn(window, 'removeEventListener');
        const { unmount } = renderHook(() => useFavorites());
        unmount();
        expect(spy).toHaveBeenCalledWith('message', expect.any(Function));
        spy.mockRestore();
    });
});
