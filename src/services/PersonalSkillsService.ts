import * as vscode from 'vscode';
import { Skill, PersonalSkillInput } from '../types/skill';

const STORAGE_KEY = 'lexisSkills.personalSkills';

/**
 * Service for managing personal skills in VS Code globalState
 * 
 * Personal skills are user-created skills stored locally.
 * In v4 (database), this will sync with the backend API.
 */
export class PersonalSkillsService {
    constructor(private readonly context: vscode.ExtensionContext) {}

    /**
     * Generate a unique ID for a new personal skill
     */
    private generateId(): string {
        return `personal-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    }

    /**
     * Get all personal skills
     */
    getAll(): Skill[] {
        return this.context.globalState.get<Skill[]>(STORAGE_KEY, []);
    }

    /**
     * Get a personal skill by ID
     */
    getById(skillId: string): Skill | undefined {
        return this.getAll().find(s => s.id === skillId);
    }

    /**
     * Create a new personal skill
     * @returns The created skill with generated ID
     */
    create(input: PersonalSkillInput): Skill {
        const skills = this.getAll();
        
        const newSkill: Skill = {
            ...input,
            id: this.generateId(),
            path: '', // Personal skills don't have file paths
            isPersonal: true
        };

        skills.push(newSkill);
        this.context.globalState.update(STORAGE_KEY, skills);
        
        return newSkill;
    }

    /**
     * Update an existing personal skill
     * @returns The updated skill, or undefined if not found
     */
    update(skill: Skill): Skill | undefined {
        const skills = this.getAll();
        const index = skills.findIndex(s => s.id === skill.id);

        if (index === -1) {
            return undefined;
        }

        // Ensure isPersonal flag stays true
        const updatedSkill: Skill = {
            ...skill,
            isPersonal: true,
            path: '' // Personal skills don't have file paths
        };

        skills[index] = updatedSkill;
        this.context.globalState.update(STORAGE_KEY, skills);
        
        return updatedSkill;
    }

    /**
     * Delete a personal skill
     * @returns true if deleted, false if not found
     */
    async delete(skillId: string): Promise<boolean> {
        const skills = this.getAll();
        const index = skills.findIndex(s => s.id === skillId);

        if (index === -1) {
            return false;
        }

        // Show confirmation dialog
        const skillName = skills[index].name;
        const confirmed = await vscode.window.showWarningMessage(
            `Delete "${skillName}"?`,
            { modal: true },
            'Delete'
        );

        if (confirmed !== 'Delete') {
            return false;
        }

        skills.splice(index, 1);
        this.context.globalState.update(STORAGE_KEY, skills);
        
        return true;
    }

    /**
     * Search personal skills by query
     * Matches against name, tags, and category
     * 
     * TODO: Future feature - currently unused
     * Search filtering happens client-side in React.
     * This will be useful when we add server-side search with database.
     */
    search(query: string): Skill[] {
        if (!query.trim()) {
            return this.getAll();
        }

        const lowerQuery = query.toLowerCase();
        return this.getAll().filter(skill => {
            const nameMatch = skill.name.toLowerCase().includes(lowerQuery);
            const tagMatch = skill.tags?.some(tag => 
                tag.toLowerCase().includes(lowerQuery)
            );
            const categoryMatch = skill.category?.toLowerCase().includes(lowerQuery);
            const contentMatch = skill.content?.toLowerCase().includes(lowerQuery);

            return nameMatch || tagMatch || categoryMatch || contentMatch;
        });
    }
}
