import * as vscode from 'vscode';
import { WebviewToExtensionMessage, ExtensionToWebviewMessage } from '../types';
import { MessageRouter, SkillsService, StorageService, PersonalSkillsService, ApiService, AuthService, SyncService } from '../services';
import { PersonalSkillDocumentProvider, PERSONAL_SKILL_SCHEME } from './PersonalSkillDocumentProvider';

/**
 * Provides the skills webview for the sidebar
 * 
 * This provider is now slim - it only handles:
 * - Webview setup and configuration
 * - HTML generation
 * - Message routing (delegated to MessageRouter)
 * 
 * All business logic lives in services:
 * - SkillsService: loading and searching skills
 * - StorageService: persisting favorites, recents
 * - PersonalSkillsService: CRUD for personal skills (online-first with API)
 * - ApiService: HTTP client for backend API
 * - AuthService: User authentication and ID management
 * - SyncService: Background sync of pending changes
 * - MessageRouter: routing messages to services
 */
export class SkillsViewProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'skillsExplorer';

    private _view?: vscode.WebviewView;
    private _messageRouter: MessageRouter;
    private _documentProvider: PersonalSkillDocumentProvider;
    private _syncService: SyncService;

    constructor(
        private readonly _extensionUri: vscode.Uri,
        context: vscode.ExtensionContext
    ) {
        // Initialize services (v4: online-first architecture)
        const skillsService = new SkillsService(_extensionUri.fsPath);
        const storageService = new StorageService(context);
        
        // Get API base URL from settings (falls back to local development)
        const config = vscode.workspace.getConfiguration('skillLibrary');
        const apiBaseUrl = config.get<string>('apiBaseUrl', 'http://localhost:7071/api');
        
        const apiService = new ApiService(apiBaseUrl);
        const authService = new AuthService(context);
        const personalSkillsService = new PersonalSkillsService(context, apiService, authService);
        this._messageRouter = new MessageRouter(skillsService, storageService, personalSkillsService, authService);

        // Start background sync service
        this._syncService = new SyncService(
            apiService, 
            authService, 
            personalSkillsService,
            (status) => this._handleSyncStatusChanged(status)
        );
        context.subscriptions.push(this._syncService);

        // Register virtual document provider for personal skills
        // NOTE: Registered here (not in bootstrap) because it's tightly coupled
        // to this provider and shares the personalSkillsService instance
        this._documentProvider = new PersonalSkillDocumentProvider(personalSkillsService);
        context.subscriptions.push(
            vscode.workspace.registerTextDocumentContentProvider(
                PERSONAL_SKILL_SCHEME,
                this._documentProvider
            )
        );

        // Connect document provider to message router
        this._messageRouter.setDocumentProvider(this._documentProvider);
    }

    /**
     * Handle sync status changes and notify webview
     */
    private _handleSyncStatusChanged(status: 'syncing' | 'synced' | 'error'): void {
        if (this._view) {
            this._sendMessage({ command: 'syncStatusChanged', status });
        }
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

        // Handle messages from webview - delegate to MessageRouter
        webviewView.webview.onDidReceiveMessage(
            async (message: WebviewToExtensionMessage) => {
                const response = await this._messageRouter.handleMessage(message);
                
                // Send response(s) back to webview
                if (response) {
                    if (Array.isArray(response)) {
                        response.forEach(msg => this._sendMessage(msg));
                    } else {
                        this._sendMessage(response);
                    }
                }
            }
        );
    }

    /**
     * Send a message to the webview
     */
    private _sendMessage(message: ExtensionToWebviewMessage): void {
        this._view?.webview.postMessage(message);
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
