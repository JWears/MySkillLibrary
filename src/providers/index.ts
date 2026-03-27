import * as vscode from 'vscode';
import { WebviewProviderDefinition } from '../types';
import { SkillsViewProvider } from './SkillsViewProvider';

/**
 * Factory function to create all provider definitions
 * Providers are instantiated with extensionUri and context
 */
export function createProviders(
    extensionUri: vscode.Uri,
    context: vscode.ExtensionContext
): WebviewProviderDefinition[] {
    return [
        {
            viewId: SkillsViewProvider.viewType,
            provider: new SkillsViewProvider(extensionUri, context)
        }
    ];
}
