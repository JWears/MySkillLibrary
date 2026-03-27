import * as vscode from 'vscode';
import { WebviewToExtensionMessage, ExtensionToWebviewMessage } from '../types';
import { SkillsService } from './SkillsService';
import { StorageService } from './StorageService';

/**
 * Routes messages from webview to appropriate services
 * 
 * This separates message handling from the WebviewViewProvider,
 * making the code more testable and maintainable.
 * 
 * Each message type is handled by delegating to the appropriate service.
 */
export class MessageRouter {
    constructor(
        private readonly skillsService: SkillsService,
        private readonly storageService: StorageService
    ) {}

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

            case 'requestFavorites':
                return this._handleRequestFavorites();

            case 'toggleFavorite':
                return this._handleToggleFavorite(message.skillId);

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
        const skillId = skillPath.split(/[\\/]/).pop() ?? '';
        if (skillId) {
            this.storageService.addRecent(skillId);
        }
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
}
