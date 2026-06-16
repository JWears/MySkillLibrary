import * as vscode from 'vscode';
import { WebviewToExtensionMessage, ExtensionToWebviewMessage, Skill, PersonalSkillInput, AuthStatus } from '../types';
import { SkillsService } from './SkillsService';
import { StorageService } from './StorageService';
import { PersonalSkillsService } from './PersonalSkillsService';
import { AuthService } from './AuthService';
import { PersonalSkillDocumentProvider, PERSONAL_SKILL_SCHEME } from '../providers/PersonalSkillDocumentProvider';

/**
 * Routes messages from webview to appropriate services
 * 
 * This separates message handling from the WebviewViewProvider,
 * making the code more testable and maintainable.
 * 
 * Each message type is handled by delegating to the appropriate service.
 */
export class MessageRouter {
    private _documentProvider?: PersonalSkillDocumentProvider;

    constructor(
        private readonly skillsService: SkillsService,
        private readonly storageService: StorageService,
        private readonly personalSkillsService: PersonalSkillsService,
        private readonly authService: AuthService
    ) {}

    /**
     * Set the document provider for opening personal skills
     * Called after registration in extension.ts
     */
    setDocumentProvider(provider: PersonalSkillDocumentProvider): void {
        this._documentProvider = provider;
    }

    /**
     * Handle an incoming message from the webview
     * @returns Response message to send back, or null if no response needed
     */
    async handleMessage(
        message: WebviewToExtensionMessage
    ): Promise<ExtensionToWebviewMessage | ExtensionToWebviewMessage[] | null> {
        switch (message.command) {
            case 'requestSkills':
                return this._handleRequestSkills();

            case 'searchSkills':
                return this._handleSearchSkills(message.query);

            case 'openSkill':
                await this._handleOpenSkill(message.skillPath);
                return null; // No response needed

            case 'openPersonalSkill':
                await this._handleOpenPersonalSkill(message.skillId);
                return null; // No response needed

            case 'requestFavorites':
                return this._handleRequestFavorites();

            case 'toggleFavorite':
                return this._handleToggleFavorite(message.skillId);

            case 'requestPersonalSkills':
                return this._handleRequestPersonalSkills();

            case 'createPersonalSkill':
                return this._handleCreatePersonalSkill(message.skill);

            case 'updatePersonalSkill':
                return this._handleUpdatePersonalSkill(message.skill);

            case 'deletePersonalSkill':
                return this._handleDeletePersonalSkill(message.skillId);

            case 'signIn':
                return this._handleSignIn();

            case 'signOut':
                return this._handleSignOut();

            case 'requestAuthStatus':
                return this._handleRequestAuthStatus();

            default:
                console.warn('Unknown message command:', (message as any).command);
                return null;
        }
    }

    /**
     * Handle request for all skills
     */
    private _handleRequestSkills(): ExtensionToWebviewMessage {
        const skills = this.skillsService.loadSkills();
        return { command: 'updateSkills', skills };
    }

    /**
     * Handle search request
     */
    private _handleSearchSkills(query: string): ExtensionToWebviewMessage {
        const skills = this.skillsService.searchSkills(query);
        return { command: 'updateSkills', skills };
    }

    /**
     * Handle opening a skill file
     */
    private async _handleOpenSkill(skillPath: string): Promise<void> {
        const uri = vscode.Uri.file(skillPath);
        await vscode.commands.executeCommand('vscode.open', uri);
        
        // Optionally track in recents
        const skillId = (skillPath.split(/[\\/]/).pop() ?? '').replace(/\.md$/, '');
        if (skillId) {
            this.storageService.addRecent(skillId);
        }
    }

    /**
     * Handle opening a personal skill (virtual document)
     */
    private async _handleOpenPersonalSkill(skillId: string): Promise<void> {
        if (!this._documentProvider) {
            vscode.window.showErrorMessage('Personal skill preview not available');
            return;
        }

        const skill = await this.personalSkillsService.getById(skillId);
        if (!skill) {
            vscode.window.showErrorMessage('Personal skill not found');
            return;
        }

        const uri = this._documentProvider.createUri(skillId, skill.name);
        
        // Open as markdown preview
        await vscode.commands.executeCommand('markdown.showPreview', uri);
        
        // Track in recents
        this.storageService.addRecent(skillId);
    }

    /**
     * Handle request for favorites
     */
    private _handleRequestFavorites(): ExtensionToWebviewMessage {
        const favorites = this.storageService.getFavorites();
        return { command: 'updateFavorites', favorites };
    }

    /**
     * Handle toggling a favorite
     */
    private _handleToggleFavorite(skillId: string): ExtensionToWebviewMessage {
        const favorites = this.storageService.toggleFavorite(skillId);
        return { command: 'updateFavorites', favorites };
    }

    // ========== Personal Skills CRUD ==========

    /**
     * Handle request for all personal skills
     */
    private async _handleRequestPersonalSkills(): Promise<ExtensionToWebviewMessage> {
        const skills = await this.personalSkillsService.getAll();
        return { command: 'updatePersonalSkills', skills };
    }

    /**
     * Handle creating a new personal skill
     */
    private async _handleCreatePersonalSkill(
        skill: PersonalSkillInput
    ): Promise<ExtensionToWebviewMessage> {
        await this.personalSkillsService.create(skill);
        const skills = await this.personalSkillsService.getAll();
        return { command: 'updatePersonalSkills', skills };
    }

    /**
     * Handle updating a personal skill
     */
    private async _handleUpdatePersonalSkill(
        skill: Skill
    ): Promise<ExtensionToWebviewMessage> {
        await this.personalSkillsService.update(skill);
        const skills = await this.personalSkillsService.getAll();
        return { command: 'updatePersonalSkills', skills };
    }

    /**
     * Handle deleting a personal skill
     */
    private async _handleDeletePersonalSkill(
        skillId: string
    ): Promise<ExtensionToWebviewMessage> {
        await this.personalSkillsService.delete(skillId);
        const skills = await this.personalSkillsService.getAll();
        return { command: 'updatePersonalSkills', skills };
    }

    // ========== Authentication ==========

    /**
     * Handle sign in request
     */
    private async _handleSignIn(): Promise<ExtensionToWebviewMessage> {
        await this.authService.signIn();
        return this._getAuthStatusMessage();
    }

    /**
     * Handle sign out request
     */
    private async _handleSignOut(): Promise<ExtensionToWebviewMessage> {
        await this.authService.signOut();
        return this._getAuthStatusMessage();
    }

    /**
     * Handle request for current auth status
     */
    private _handleRequestAuthStatus(): ExtensionToWebviewMessage {
        return this._getAuthStatusMessage();
    }

    /**
     * Get current auth status as a message
     */
    private _getAuthStatusMessage(): ExtensionToWebviewMessage {
        const auth: AuthStatus = {
            isAuthenticated: this.authService.isAuthenticated(),
            userName: this.authService.getUserName() ?? undefined,
            userId: undefined // userId is async, not needed for UI
        };
        return { command: 'updateAuthStatus', auth };
    }
}