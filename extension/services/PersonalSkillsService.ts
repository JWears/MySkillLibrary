import * as vscode from 'vscode';
import { Skill, PersonalSkillInput } from '../types';
import { ApiService, ApiError } from './ApiService';
import { AuthService } from './AuthService';

const STORAGE_KEY = 'lexisSkills.personalSkills';
const PENDING_CHANGES_KEY = 'lexisSkills.pendingChanges';

interface PendingChange {
    type: 'create' | 'update' | 'delete';
    skillId?: string;
    data?: PersonalSkillInput | Skill;
    timestamp: string;
}

/**
 * Service for managing personal skills (online-first with offline fallback)
 * 
 * v4 Architecture:
 * - Tries API first (online-first approach)
 * - Falls back to globalState when offline
 * - Queues changes for later sync when offline
 * - Maintains local cache in globalState
 */
export class PersonalSkillsService {
    constructor(
        private readonly context: vscode.ExtensionContext,
        private readonly apiService?: ApiService,
        private readonly authService?: AuthService
    ) {}

    /**
     * Ensure the API service has a valid auth token
     * Returns false if not authenticated
     */
    private async ensureAuth(): Promise<boolean> {
        if (!this.apiService || !this.authService) {
            return false;
        }

        // Check if already authenticated
        const token = await this.authService.getAuthToken();
        if (token) {
            this.apiService.setAuthToken(token);
            return true;
        }

        // Not authenticated - prompt user to sign in
        const action = await vscode.window.showWarningMessage(
            'Sign in with GitHub to sync your skills across devices',
            'Sign In',
            'Work Offline'
        );

        if (action === 'Sign In') {
            const success = await this.authService.signIn();
            if (success) {
                const newToken = await this.authService.getAuthToken();
                if (newToken) {
                    this.apiService.setAuthToken(newToken);
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Generate a unique ID for a new personal skill
     */
    private generateId(): string {
        return `personal-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    }

    /**
     * Get all personal skills (tries API first, falls back to local).
     * Intentionally silent — never prompts for sign-in. Write operations
     * (create, update, delete) are the right place to ask the user to authenticate.
     */
    async getAll(): Promise<Skill[]> {
        if (this.apiService && this.authService) {
            const token = await this.authService.getAuthToken();
            if (token) {
                this.apiService.setAuthToken(token);
                try {
                    const response = await this.apiService.get<{ skills: Skill[] }>('/skills');
                    await this.updateCache(response.skills);
                    return response.skills;
                } catch (error) {
                    console.warn('API unavailable, using local cache:', error);
                }
            }
        }

        return this.getLocalSkills();
    }

    /**
     * Get a personal skill by ID
     */
    async getById(skillId: string): Promise<Skill | undefined> {
        const skills = await this.getAll();
        return skills.find(s => s.id === skillId);
    }

    /**
     * Get skills from local cache (synchronous)
     */
    getLocalSkills(): Skill[] {
        return this.context.globalState.get<Skill[]>(STORAGE_KEY, []);
    }

    /**
     * Create a new personal skill
     * @returns The created skill with generated ID
     */
    async create(input: PersonalSkillInput): Promise<Skill> {
        console.log('[PersonalSkillsService] Creating skill:', input.name);
        
        const newSkill: Skill = {
            ...input,
            id: this.generateId(),
            path: '',
            isPersonal: true,
            syncStatus: 'pending'
        };

        const isAuthenticated = await this.ensureAuth();
        console.log('[PersonalSkillsService] ensureAuth returned:', isAuthenticated);

        if (isAuthenticated) {
            try {
                console.log('[PersonalSkillsService] Posting to API...');
                const response = await this.apiService!.post<{ skill: Skill }>(
                    '/skills',
                    input
                );
                console.log('[PersonalSkillsService] API response:', response);
                
                // API created successfully - update with server data
                const createdSkill = { ...response.skill, syncStatus: 'synced' as const };
                await this.addToCache(createdSkill);
                vscode.window.showInformationMessage(`Skill "${input.name}" saved to cloud`);
                return createdSkill;
            } catch (error) {
                console.error('[PersonalSkillsService] API error:', error);
                vscode.window.showWarningMessage(`Could not sync "${input.name}" to cloud - saved locally`);
                // Queue for sync — store the temp client ID so sync can clean up the local entry
                await this.queueChange({ type: 'create', skillId: newSkill.id, data: input, timestamp: new Date().toISOString() });
            }
        }

        // Offline or API failed - save locally
        console.log('[PersonalSkillsService] Saving locally');
        await this.addToCache(newSkill);
        return newSkill;
    }

    /**
     * Update an existing personal skill
     * @returns The updated skill, or undefined if not found
     */
    async update(skill: Skill): Promise<Skill | undefined> {
        const existing = await this.getById(skill.id);
        if (!existing) {
            return undefined;
        }

        const updatedSkill: Skill = {
            ...skill,
            isPersonal: true,
            path: '',
            syncStatus: 'pending'
        };

        if (await this.ensureAuth()) {
            try {
                const response = await this.apiService!.put<{ skill: Skill }>(
                    `/skills/${skill.id}`,
                    skill
                );
                
                const synced = { ...response.skill, syncStatus: 'synced' as const };
                await this.updateInCache(synced);
                return synced;
            } catch (error) {
                console.warn('Failed to update skill via API, saving locally:', error);
                await this.queueChange({ type: 'update', skillId: skill.id, data: skill, timestamp: new Date().toISOString() });
            }
        }

        // Offline or API failed - update locally
        await this.updateInCache(updatedSkill);
        return updatedSkill;
    }

    /**
     * Delete a personal skill
     * @returns true if deleted, false if not found
     */
    async delete(skillId: string): Promise<boolean> {
        const skills = this.getLocalSkills();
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

        if (await this.ensureAuth()) {
            try {
                await this.apiService!.delete(`/skills/${skillId}`);
                
                // API delete successful - remove from cache
                await this.removeFromCache(skillId);
                return true;
            } catch (error) {
                console.warn('Failed to delete skill via API, queueing for sync:', error);
                await this.queueChange({ type: 'delete', skillId, timestamp: new Date().toISOString() });
            }
        }

        // Offline or API failed - mark for deletion
        skills[index].syncStatus = 'pending';
        await this.context.globalState.update(STORAGE_KEY, skills);
        return true;
    }

    /**
     * Search personal skills by query
     * 
     * TODO: Future feature - currently unused
     * Search filtering happens client-side in React.
     */
    async search(query: string): Promise<Skill[]> {
        const skills = await this.getAll();

        if (!query.trim()) {
            return skills;
        }

        const lowerQuery = query.toLowerCase();
        return skills.filter(skill => {
            const nameMatch = skill.name.toLowerCase().includes(lowerQuery);
            const tagMatch = skill.tags?.some(tag => 
                tag.toLowerCase().includes(lowerQuery)
            );
            const categoryMatch = skill.category?.toLowerCase().includes(lowerQuery);
            const contentMatch = skill.content?.toLowerCase().includes(lowerQuery);

            return nameMatch || tagMatch || categoryMatch || contentMatch;
        });
    }

    // ========== Cache Management ==========

    private async updateCache(skills: Skill[]): Promise<void> {
        await this.context.globalState.update(STORAGE_KEY, skills);
    }

    private async addToCache(skill: Skill): Promise<void> {
        const skills = this.getLocalSkills();
        skills.push(skill);
        await this.context.globalState.update(STORAGE_KEY, skills);
    }

    private async updateInCache(skill: Skill): Promise<void> {
        const skills = this.getLocalSkills();
        const index = skills.findIndex(s => s.id === skill.id);
        if (index !== -1) {
            skills[index] = skill;
            await this.context.globalState.update(STORAGE_KEY, skills);
        }
    }

    private async removeFromCache(skillId: string): Promise<void> {
        const skills = this.getLocalSkills();
        const filtered = skills.filter(s => s.id !== skillId);
        await this.context.globalState.update(STORAGE_KEY, filtered);
    }

    // ========== Offline Change Queue ==========

    private async queueChange(change: PendingChange): Promise<void> {
        const pending = this.context.globalState.get<PendingChange[]>(PENDING_CHANGES_KEY, []);
        pending.push(change);
        await this.context.globalState.update(PENDING_CHANGES_KEY, pending);
    }

    /**
     * Get pending changes waiting to sync
     */
    getPendingChanges(): PendingChange[] {
        return this.context.globalState.get<PendingChange[]>(PENDING_CHANGES_KEY, []);
    }

    /**
     * Clear pending changes after sync.
     * Pass successIndices to remove only the changes that succeeded;
     * omit it to clear everything (e.g. on a full reset).
     */
    async clearPendingChanges(successIndices?: number[]): Promise<void> {
        if (successIndices === undefined) {
            await this.context.globalState.update(PENDING_CHANGES_KEY, []);
            return;
        }
        const pending = this.context.globalState.get<PendingChange[]>(PENDING_CHANGES_KEY, []);
        const remaining = pending.filter((_, i) => !successIndices.includes(i));
        await this.context.globalState.update(PENDING_CHANGES_KEY, remaining);
    }
}
