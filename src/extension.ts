import * as vscode from 'vscode';
import { SkillsTreeProvider } from './providers/skillsTreeProvider';
import { openSkill } from './commands/openSkill';

export function activate(context: vscode.ExtensionContext) {
    console.log('Lexis Skills Library is now active');

    // Initialize the tree provider
    const skillsTreeProvider = new SkillsTreeProvider(context.extensionPath);
    
    // Register the tree view
    const treeView = vscode.window.createTreeView('skillsExplorer', {
        treeDataProvider: skillsTreeProvider,
        showCollapseAll: false
    });

    // Register commands
    const openSkillCommand = vscode.commands.registerCommand(
        'lexisSkills.openSkill',
        (skillUri: vscode.Uri) => openSkill(skillUri)
    );

    const refreshSkillsCommand = vscode.commands.registerCommand(
        'lexisSkills.refreshSkills',
        () => skillsTreeProvider.refresh()
    );

    const filterSkillsCommand = vscode.commands.registerCommand(
        'lexisSkills.filterSkills',
        async () => {
            const input = await vscode.window.showInputBox({
                prompt: 'Filter skills by name',
                placeHolder: 'Type to filter...'
            });
            if (input !== undefined) {
                skillsTreeProvider.setFilter(input);
                vscode.commands.executeCommand('setContext', 'lexisSkills.filterActive', input.length > 0);
            }
        }
    );

    const clearFilterCommand = vscode.commands.registerCommand(
        'lexisSkills.clearFilter',
        () => {
            skillsTreeProvider.clearFilter();
            vscode.commands.executeCommand('setContext', 'lexisSkills.filterActive', false);
        }
    );

    // Add to subscriptions for cleanup
    context.subscriptions.push(
        treeView,
        openSkillCommand,
        refreshSkillsCommand,
        filterSkillsCommand,
        clearFilterCommand
    );
}

export function deactivate() {
    console.log('Lexis Skills Library has been deactivated');
}
