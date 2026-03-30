import { renderHook, act, waitFor } from '@testing-library/react';
import { useSkills } from './useSkills';
import { mockVsCodeApi } from './../test/setup';
import { mockSkills } from './../test/fixtures/skills';

describe('useSkills', () => {
    it('starts loading and requests skills on mount', () => {
        const { result } = renderHook(() => useSkills());
        expect(result.current.isLoading).toBe(true);
        expect(result.current.skills).toEqual([]);
        expect(mockVsCodeApi.postMessage).toHaveBeenCalledWith({ command: 'requestSkills' });
    });

    it('updates state when skills message received', async () => {
        const { result } = renderHook(() => useSkills());

        act(() => {
            window.dispatchEvent(new MessageEvent('message', {
                data: { command: 'updateSkills', skills: mockSkills }
            }));
        });

        await waitFor(() => {
            expect(result.current.skills).toEqual(mockSkills);
            expect(result.current.isLoading).toBe(false);
        });
    });

    it('handles error message and clears on success', async () => {
        const { result } = renderHook(() => useSkills());

        act(() => {
            window.dispatchEvent(new MessageEvent('message', {
                data: { command: 'showError', error: 'Failed to load' }
            }));
        });

        await waitFor(() => expect(result.current.error).toBe('Failed to load'));

        act(() => {
            window.dispatchEvent(new MessageEvent('message', {
                data: { command: 'updateSkills', skills: mockSkills }
            }));
        });

        await waitFor(() => expect(result.current.error).toBeNull());
    });

    it('handleSearch and handleSkillClick post messages', () => {
        const { result } = renderHook(() => useSkills());

        act(() => result.current.handleSearch('angular'));
        expect(mockVsCodeApi.postMessage).toHaveBeenCalledWith({ command: 'searchSkills', query: 'angular' });

        act(() => result.current.handleSkillClick('/skills/test.md'));
        expect(mockVsCodeApi.postMessage).toHaveBeenCalledWith({ command: 'openSkill', skillPath: '/skills/test.md' });
    });

    it('cleans up event listener on unmount', () => {
        const spy = vi.spyOn(window, 'removeEventListener');
        const { unmount } = renderHook(() => useSkills());
        unmount();
        expect(spy).toHaveBeenCalledWith('message', expect.any(Function));
        spy.mockRestore();
    });
});
