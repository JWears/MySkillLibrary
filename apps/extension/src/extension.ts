import * as vscode from 'vscode';
import { bootstrap } from './bootstrap';
import { createCommands } from './commands';
import { createProviders } from './providers';

export function activate(context: vscode.ExtensionContext) {
    bootstrap(context, {
        commands: createCommands(context),
        webviewProviders: createProviders(context.extensionUri, context)
    });
}

export function deactivate() {
    console.log('Lexis Skills Library has been deactivated');
}
