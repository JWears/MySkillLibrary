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

        if (await this.ensureAuth()) {
            try {
                const response = await this.apiService!.post<{ skill: Skill }>(
                    '/skills',
                    input
                );

                // API created successfully - update with server data
                const createdSkill = { ...response.skill, syncStatus: 'synced' as const };
                await this.addToCache(createdSkill);
                vscode.window.showInformationMessage(`Skill "${input.name}" saved to cloud`);
                return createdSkill;
            } catch (error) {
                console.warn('Failed to create skill via API, saving locally:', error);
                vscode.window.showWarningMessage(`Could not sync "${input.name}" to cloud - saved locally`);
                // Fall through to local save + queue below
            }
        }

        // Offline, unauthenticated, or API failed - save locally and queue for later sync.
        // The queued change carries the temp client ID so a later getAll() can reconcile it.
        await this.addToCache(newSkill);
        await this.queueChange({ type: 'create', skillId: newSkill.id, data: input, timestamp: new Date().toISOString() });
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
                // Fall through to local save + queue below
            }
        }

        // Offline, unauthenticated, or API failed - update locally and queue for later sync
        await this.updateInCache(updatedSkill);
        await this.queueChange({ type: 'update', skillId: skill.id, data: skill, timestamp: new Date().toISOString() });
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

        // If this skill was created offline and never reached the server, just drop it
        // locally and cancel its queued create — no server round-trip needed.
        if (await this.cancelPendingCreate(skillId)) {
            await this.removeFromCache(skillId);
            return true;
        }

        if (await this.ensureAuth()) {
            try {
                await this.apiService!.delete(`/skills/${skillId}`);

                // API delete successful - remove from cache
                await this.removeFromCache(skillId);
                return true;
            } catch (error) {
                console.warn('Failed to delete skill via API, queueing for sync:', error);
                // Fall through to soft-delete + queue below
            }
        }

        // Offline, unauthenticated, or API failed - mark for deletion and queue for later sync
        skills[index].syncStatus = 'pending';
        await this.context.globalState.update(STORAGE_KEY, skills);
        await this.queueChange({ type: 'delete', skillId, timestamp: new Date().toISOString() });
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

    /**
     * Queue an offline change for later sync, collapsing redundant operations
     * for the same skill so we never post/patch a temp client ID the server
     * never saw, and consecutive edits don't pile up.
     */
    private async queueChange(change: PendingChange): Promise<void> {
        const pending = this.context.globalState.get<PendingChange[]>(PENDING_CHANGES_KEY, []);

        if (change.type === 'update') {
            const pendingCreate = pending.find(c => c.skillId === change.skillId && c.type === 'create');
            if (pendingCreate) {
                // Skill isn't on the server yet — fold the edit into the pending create
                pendingCreate.data = change.data;
                await this.context.globalState.update(PENDING_CHANGES_KEY, pending);
                return;
            }
            // Collapse consecutive updates down to the latest
            const remaining = pending.filter(c => !(c.skillId === change.skillId && c.type === 'update'));
            remaining.push(change);
            await this.context.globalState.update(PENDING_CHANGES_KEY, remaining);
            return;
        }

        if (change.type === 'delete') {
            // A delete supersedes any queued update for the same skill
            const remaining = pending.filter(c => !(c.skillId === change.skillId && c.type === 'update'));
            remaining.push(change);
            await this.context.globalState.update(PENDING_CHANGES_KEY, remaining);
            return;
        }

        // create
        pending.push(change);
        await this.context.globalState.update(PENDING_CHANGES_KEY, pending);
    }

    /**
     * Cancel a queued (not-yet-synced) create for a skill.
     * @returns true if a pending create was found and removed
     */
    private async cancelPendingCreate(skillId: string): Promise<boolean> {
        const pending = this.context.globalState.get<PendingChange[]>(PENDING_CHANGES_KEY, []);
        const hasCreate = pending.some(c => c.skillId === skillId && c.type === 'create');
        if (!hasCreate) {
            return false;
        }
        const remaining = pending.filter(c => c.skillId !== skillId);
        await this.context.globalState.update(PENDING_CHANGES_KEY, remaining);
        return true;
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
