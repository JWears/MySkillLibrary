import { useState, useEffect, useCallback } from 'react';
import { vscode } from '../utilities/vscode';
import { Skill, ExtensionMessage } from '../types';

/**
 * Custom hook for managing skills data
 * Handles loading, searching, and receiving skills from the extension
 * 
 * React Concept: Custom Hooks
 * - Extract reusable stateful logic into a function
 * - Always start with "use" prefix
 * - Can use other hooks inside (useState, useEffect, etc.)
 * - Similar to Angular services, but tied to component lifecycle
 */
export function useSkills() {
    // useState: Declare state variables
    // Returns [currentValue, setterFunction]
    const [skills, setSkills] = useState<Skill[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // useCallback: Memoize function to prevent unnecessary re-renders
    // Similar to Angular's avoiding recreating functions in templates
    const handleSearch = useCallback((query: string) => {
        vscode.postMessage({ command: 'searchSkills', query });
    }, []);

    const handleSkillClick = useCallback((skillPath: string) => {
        vscode.postMessage({ command: 'openSkill', skillPath });
    }, []);

    /**
     * Open a personal skill (virtual document preview)
     */
    const handlePersonalSkillClick = useCallback((skillId: string) => {
        vscode.postMessage({ command: 'openPersonalSkill', skillId });
    }, []);

    // useEffect: Run side effects (like ngOnInit + ngOnDestroy combined)
    // Empty dependency array [] means "run once on mount"
    useEffect(() => {
        // Message handler for receiving data from extension
        const handleMessage = (event: MessageEvent<ExtensionMessage>) => {
            const message = event.data;

            switch (message.command) {
                case 'updateSkills':
                    setSkills(message.skills);
                    setIsLoading(false);
                    setError(null);
                    break;

                case 'setLoading':
                    setIsLoading(message.isLoading);
                    break;

                case 'showError':
                    setError(message.error);
                    setIsLoading(false);
                    break;
            }
        };

        // Subscribe to messages
        window.addEventListener('message', handleMessage);

        // Request initial skills data
        vscode.postMessage({ command: 'requestSkills' });

        // Cleanup function (like ngOnDestroy)
        // React calls this when component unmounts
        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []); // Empty array = run once on mount

    // Return state and handlers for components to use
    return {
        skills,
        isLoading,
        error,
        handleSearch,
        handleSkillClick,
        handlePersonalSkillClick
    };
}
