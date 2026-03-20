import * as vscode from 'vscode';

/**
 * Opens a skill file in markdown preview mode
 * @param skillUri - The URI of the skill markdown file to open
 */
export async function openSkill(skillUri: vscode.Uri): Promise<void> {
    if (!skillUri) {
        vscode.window.showErrorMessage('No skill selected');
        return;
    }

    try {
        // Open the markdown file in preview mode
        await vscode.commands.executeCommand('markdown.showPreview', skillUri);
    } catch (error) {
        vscode.window.showErrorMessage(`Failed to open skill: ${error}`);
    }
}
