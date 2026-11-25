import * as vscode from 'vscode';

/**
 * Definition for a command to be registered
 */
export interface CommandDefinition {
    /** Command ID (must match package.json) */
    id: string;
    /** Command handler function */
    handler: (...args: any[]) => any;
}

/**
 * Definition for a webview view provider
 */
export interface WebviewProviderDefinition {
    /** View ID (must match package.json) */
    viewId: string;
    /** Provider instance or factory */
    provider: vscode.WebviewViewProvider;
}

/**
 * All extension registrations bundled together
 */
export interface ExtensionRegistrations {
    commands: CommandDefinition[];
    webviewProviders: WebviewProviderDefinition[];
}
