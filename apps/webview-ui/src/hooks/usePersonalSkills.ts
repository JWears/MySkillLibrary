import { useState, useEffect, useCallback } from 'react';
import { vscode } from '../utilities/vscode';
import { ExtensionMessage, Skill, PersonalSkillInput } from '../types';

/**
 * Custom hook for managing personal skills
 * 
 * Handles:
 * - Loading personal skills from extension storage
 * - Creating new personal skills
 * - Updating existing personal skills
 * - Deleting personal skills (with confirmation in extension)
 * 
 * Uses optimistic updates where appropriate for responsive UI.
 */
export function usePersonalSkills() {
    const [personalSkills, setPersonalSkills] = useState<Skill[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    /**
     * Create a new personal skill
     * Uses optimistic update - adds to UI immediately
     */
    const createSkill = useCallback((input: PersonalSkillInput) => {
        // Optimistic update with temporary ID
        const tempSkill: Skill = {
            ...input,
            id: `temp-${Date.now()}`,
            path: '',
            isPersonal: true
        };
        setPersonalSkills(prev => [...prev, tempSkill]);

        // Send to extension for persistence (will get real ID back)
        vscode.postMessage({ command: 'createPersonalSkill', skill: input });
    }, []);

    /**
     * Update an existing personal skill
     * Uses optimistic update
     */
    const updateSkill = useCallback((skill: Skill) => {
        // Optimistic update
        setPersonalSkills(prev => 
            prev.map(s => s.id === skill.id ? skill : s)
        );

        // Send to extension for persistence
        vscode.postMessage({ command: 'updatePersonalSkill', skill });
    }, []);

    /**
     * Delete a personal skill
     * No optimistic update - extension shows confirmation dialog first
     */
    const deleteSkill = useCallback((skillId: string) => {
        // Send to extension - it will show confirmation and respond
        vscode.postMessage({ command: 'deletePersonalSkill', skillId });
    }, []);

    /**
     * Get a personal skill by ID
     */
    const getSkillById = useCallback((skillId: string): Skill | undefined => {
        return personalSkills.find(s => s.id === skillId);
    }, [personalSkills]);

    // Listen for personal skills updates from extension
    useEffect(() => {
        const handleMessage = (event: MessageEvent<ExtensionMessage>) => {
            if (event.data.command === 'updatePersonalSkills') {
                setPersonalSkills(event.data.skills);
                setIsLoading(false);
            }
        };

        window.addEventListener('message', handleMessage);

        // Request initial personal skills from extension
        vscode.postMessage({ command: 'requestPersonalSkills' });

        return () => window.removeEventListener('message', handleMessage);
    }, []);

    return {
        personalSkills,
        isLoading,
        createSkill,
        updateSkill,
        deleteSkill,
        getSkillById
    };
}
