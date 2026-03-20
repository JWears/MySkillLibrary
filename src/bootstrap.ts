import * as vscode from 'vscode';
import { CommandDefinition, WebviewProviderDefinition, ExtensionRegistrations } from './types';

/**
 * Registers all commands with VS Code
 */
function registerCommands(
    context: vscode.ExtensionContext,
    commands: CommandDefinition[]
): void {
    for (const cmd of commands) {
        const disposable = vscode.commands.registerCommand(cmd.id, cmd.handler);
        context.subscriptions.push(disposable);
        console.log(`Registered command: ${cmd.id}`);
    }
}

/**
 * Registers all webview view providers with VS Code
 */
function registerWebviewProviders(
    context: vscode.ExtensionContext,
    providers: WebviewProviderDefinition[]
): void {
    for (const def of providers) {
        const disposable = vscode.window.registerWebviewViewProvider(
            def.viewId,
            def.provider
        );
        context.subscriptions.push(disposable);
        console.log(`Registered webview provider: ${def.viewId}`);
    }
}

/**
 * Bootstrap the extension by registering all components
 */
export function bootstrap(
    context: vscode.ExtensionContext,
    registrations: ExtensionRegistrations
): void {
    console.log('Bootstrapping Lexis Skills Library...');

    registerCommands(context, registrations.commands);
    registerWebviewProviders(context, registrations.webviewProviders);

    console.log('Lexis Skills Library is now active');
}
