import * as vscode from 'vscode';
import { WebviewProviderDefinition } from '../types';
import { SkillsViewProvider } from './SkillsViewProvider';

/**
 * Factory function to create all provider definitions
 * Providers that need extensionUri are created here
 */
export function createProviders(extensionUri: vscode.Uri): WebviewProviderDefinition[] {
    return [
        {
            viewId: SkillsViewProvider.viewType,
            provider: new SkillsViewProvider(extensionUri)
        }
    ];
}
