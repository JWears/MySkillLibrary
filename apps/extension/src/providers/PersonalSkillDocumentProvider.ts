import * as vscode from 'vscode';
import { PersonalSkillsService } from '../services/PersonalSkillsService';

/**
 * URI scheme for personal skill virtual documents
 */
export const PERSONAL_SKILL_SCHEME = 'personal-skill';

/**
 * Provides content for personal skill virtual documents
 * 
 * This allows us to show personal skill markdown content in VS Code's
 * editor without creating actual files on disk.
 * 
 * URI format: personal-skill:/skill-name.md?id=skill-id
 */
export class PersonalSkillDocumentProvider implements vscode.TextDocumentContentProvider {
    // TODO: Future feature - EventEmitter for live preview updates
    // VS Code subscribes to this; fire it to refresh open virtual documents
    // Currently only used by refresh() which is not yet called anywhere
    private _onDidChange = new vscode.EventEmitter<vscode.Uri>();
    readonly onDidChange = this._onDidChange.event;

    constructor(private readonly personalSkillsService: PersonalSkillsService) {}

    /**
     * Provide content for a personal skill URI
     * 
     * NOTE: This must be synchronous per VS Code API requirements.
     * We use getLocalSkills() to read from cache instead of async getById().
     */
    provideTextDocumentContent(uri: vscode.Uri): string {
        // Extract skill ID from query params
        const params = new URLSearchParams(uri.query);
        const skillId = params.get('id');

        if (!skillId) {
            return '# Error\n\nSkill ID not found in URI.';
        }

        // Use local cache (synchronous) instead of async API call
        const skill = this.personalSkillsService.getLocalSkills().find(s => s.id === skillId);

        if (!skill) {
            return '# Error\n\nPersonal skill not found.';
        }

        // Return the skill's markdown content
        // If no content, show a placeholder
        return skill.content || `# ${skill.name}\n\n*This skill has no content yet.*`;
    }

    /**
     * Notify that a skill's content has changed (triggers editor refresh)
     * 
     * TODO: Future feature - see ROADMAP.md "Technical Improvements"
     * This will be used when we add live preview updates during editing.
     * Currently not called anywhere.
     */
    refresh(skillId: string, skillName: string): void {
        const uri = this.createUri(skillId, skillName);
        this._onDidChange.fire(uri);
    }

    /**
     * Create a URI for a personal skill
     */
    createUri(skillId: string, skillName: string): vscode.Uri {
        // Sanitize skill name for use in URI path
        const safeName = skillName.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
        return vscode.Uri.parse(`${PERSONAL_SKILL_SCHEME}:/${safeName}.md?id=${encodeURIComponent(skillId)}`);
    }

    dispose(): void {
        this._onDidChange.dispose();
    }
}
