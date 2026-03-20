import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Represents a skill item in the tree view
 */
export class SkillItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly skillUri: vscode.Uri
    ) {
        super(label, vscode.TreeItemCollapsibleState.None);
        
        this.tooltip = `Click to preview: ${label}`;
        this.description = '';
        
        // Set icon to markdown file icon
        this.iconPath = new vscode.ThemeIcon('file-text');
        
        // Set command to open skill when clicked
        this.command = {
            command: 'lexisSkills.openSkill',
            title: 'Open Skill',
            arguments: [this.skillUri]
        };

        // Context value for menu contributions
        this.contextValue = 'skill';
    }
}

/**
 * Provides skill items for the tree view
 */
export class SkillsTreeProvider implements vscode.TreeDataProvider<SkillItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<SkillItem | undefined | null | void> = 
        new vscode.EventEmitter<SkillItem | undefined | null | void>();
    
    readonly onDidChangeTreeData: vscode.Event<SkillItem | undefined | null | void> = 
        this._onDidChangeTreeData.event;

    private skillsPath: string;
    private filterText: string = '';

    constructor(private extensionPath: string) {
        this.skillsPath = path.join(extensionPath, 'skills');
    }

    /**
     * Set filter text and refresh the tree
     */
    setFilter(text: string): void {
        this.filterText = text.toLowerCase();
        this.refresh();
    }

    /**
     * Clear the filter and refresh the tree
     */
    clearFilter(): void {
        this.filterText = '';
        this.refresh();
    }

    /**
     * Check if a filter is currently active
     */
    hasActiveFilter(): boolean {
        return this.filterText.length > 0;
    }

    /**
     * Refresh the tree view
     */
    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    /**
     * Get tree item representation
     */
    getTreeItem(element: SkillItem): vscode.TreeItem {
        return element;
    }

    /**
     * Get children (skill items) for the tree view
     */
    getChildren(element?: SkillItem): Thenable<SkillItem[]> {
        if (element) {
            // No nested items for now (flat list)
            return Promise.resolve([]);
        }

        return this.getSkillFiles();
    }

    /**
     * Read skill files from the skills directory
     */
    private async getSkillFiles(): Promise<SkillItem[]> {
        if (!fs.existsSync(this.skillsPath)) {
            vscode.window.showWarningMessage('Skills folder not found');
            return [];
        }

        try {
            const files = fs.readdirSync(this.skillsPath);
            const skillItems: SkillItem[] = [];

            for (const file of files) {
                if (file.endsWith('.md')) {
                    const filePath = path.join(this.skillsPath, file);
                    const stat = fs.statSync(filePath);
                    
                    if (stat.isFile()) {
                        // Convert filename to display name
                        // e.g., "localization-guardrail.md" -> "Localization Guardrail"
                        const displayName = this.formatSkillName(file);
                        const skillUri = vscode.Uri.file(filePath);
                        
                        skillItems.push(new SkillItem(displayName, skillUri));
                    }
                }
            }

            // Sort alphabetically
            skillItems.sort((a, b) => a.label.localeCompare(b.label));
            
            // Apply filter if active
            if (this.filterText) {
                return skillItems.filter(item => 
                    item.label.toLowerCase().includes(this.filterText)
                );
            }
            
            return skillItems;
        } catch (error) {
            vscode.window.showErrorMessage(`Error reading skills: ${error}`);
            return [];
        }
    }

    /**
     * Format filename to readable display name
     * e.g., "localization-guardrail.md" -> "Localization Guardrail"
     */
    private formatSkillName(filename: string): string {
        return filename
            .replace('.md', '')
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
}
