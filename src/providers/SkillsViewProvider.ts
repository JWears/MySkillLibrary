import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { Skill, SkillCategory, categoryIcons, WebviewToExtensionMessage, ExtensionToWebviewMessage } from '../types';
import { parseSkillFrontmatter } from '../utils/frontmatterParser';

/**
 * Provides the skills webview for the sidebar
 */
export class SkillsViewProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'skillsExplorer';

    private _view?: vscode.WebviewView;
    private _skillsPath: string;

    constructor(private readonly _extensionUri: vscode.Uri) {
        this._skillsPath = path.join(_extensionUri.fsPath, 'skills');
    }

    /**
     * Called when VS Code needs to create the webview
     */
    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        _context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ): void {
        this._view = webviewView;

        // Configure webview options
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        // Set HTML content
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Handle messages from webview
        webviewView.webview.onDidReceiveMessage(
            (message: WebviewToExtensionMessage) => this._handleMessage(message)
        );
    }

    /**
     * Handle incoming messages from the webview
     */
    private async _handleMessage(message: WebviewToExtensionMessage): Promise<void> {
        switch (message.command) {
            case 'requestSkills':
                const skills = this._loadSkills();
                this._sendMessage({ command: 'updateSkills', skills });
                break;

            case 'searchSkills':
                const filtered = this._searchSkills(message.query);
                this._sendMessage({ command: 'updateSkills', skills: filtered });
                break;

            case 'openSkill':
                const uri = vscode.Uri.file(message.skillPath);
                await vscode.commands.executeCommand('vscode.open', uri); // not preview but full file view
                break;
        }
    }

    /**
     * Send a message to the webview
     */
    private _sendMessage(message: ExtensionToWebviewMessage): void {
        this._view?.webview.postMessage(message);
    }

    /**
     * Load all skills from the skills folder
     */
    private _loadSkills(): Skill[] {
        if (!fs.existsSync(this._skillsPath)) {
            return [];
        }

        try {
            const files = fs.readdirSync(this._skillsPath);
            const skills: Skill[] = [];

            for (const file of files) {
                if (file.endsWith('.md')) {
                    const filePath = path.join(this._skillsPath, file);
                    const stat = fs.statSync(filePath);

                    if (stat.isFile()) {
                        // Read file and parse frontmatter
                        const content = fs.readFileSync(filePath, 'utf8');
                        const { metadata } = parseSkillFrontmatter(content);

                        skills.push({
                            id: file,
                            // Use metadata title or fallback to formatted filename
                            name: metadata.title ?? this._formatSkillName(file),
                            path: filePath,
                            // Use metadata or defaults
                            category: this._validateCategory(metadata.category),
                            version: metadata.version,
                            tags: metadata.tags ?? []
                        });
                    }
                }
            }

            return skills.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
            console.error('Error loading skills:', error);
            return [];
        }
    }

    /**
     * Validate category string and return valid SkillCategory or 'custom'
     */
    private _validateCategory(category: string | undefined): SkillCategory {
        // Use categoryIcons keys as source of truth for valid categories
        const validCategories = Object.keys(categoryIcons) as SkillCategory[];
        
        if (category && validCategories.includes(category as SkillCategory)) {
            return category as SkillCategory;
        }
        return 'custom';
    }

    /**
     * Filter skills by search query (name, tags, category)
     */
    private _searchSkills(query: string): Skill[] {
        const skills = this._loadSkills();
        if (!query.trim()) {
            return skills;
        }

        const lowerQuery = query.toLowerCase();
        return skills.filter(skill => {
            // Search in name
            if (skill.name.toLowerCase().includes(lowerQuery)) {
                return true;
            }
            // Search in category
            if (skill.category?.toLowerCase().includes(lowerQuery)) {
                return true;
            }
            // Search in tags
            if (skill.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))) {
                return true;
            }
            return false;
        });
    }

    /**
     * Format filename to display name
     */
    private _formatSkillName(filename: string): string {
        return filename
            .replace('.md', '')
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    /**
     * Generate the HTML for the webview
     */
    private _getHtmlForWebview(webview: vscode.Webview): string {
        // Get URIs for compiled React files
        const scriptUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview-ui', 'index.js')
        );
        const styleUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview-ui', 'index.css')
        );

        // Use a nonce for security
        const nonce = this._getNonce();

        return `<!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta http-equiv="Content-Security-Policy" content="
                        default-src 'none';
                        style-src ${webview.cspSource} 'unsafe-inline';
                        script-src 'nonce-${nonce}';
                        font-src ${webview.cspSource};
                    ">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <link rel="stylesheet" href="${styleUri}">
                    <title>Skills Library</title>
                </head>
                <body>
                    <div id="root"></div>
                    <script type="module" nonce="${nonce}" src="${scriptUri}"></script>
                </body>
                </html>`;
    }

    /**
     * Generate a random nonce
     */
    private _getNonce(): string {
        let text = '';
        const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        for (let i = 0; i < 32; i++) {
            text += possible.charAt(Math.floor(Math.random() * possible.length));
        }
        return text;
    }
}
