import * as vscode from 'vscode';
import { CommandDefinition } from '../types';

/**
 * Create all command definitions for the extension
 * 
 * Auth commands have been moved to the webview UI (AuthHeader component).
 * This function is kept for potential future commands.
 */
export function createCommands(_context: vscode.ExtensionContext): CommandDefinition[] {
    return [];
}

// Legacy export for backward compatibility (empty array)
export const commands: CommandDefinition[] = [];
