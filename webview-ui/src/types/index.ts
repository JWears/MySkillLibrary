/**
 * Skill categories for organization
 */
export type SkillCategory =
    | 'localization'
    | 'testing'
    | 'security'
    | 'architecture'
    | 'performance'
    | 'code-quality'
    | 'devops'
    | 'documentation'
    | 'debugging'
    | 'refactoring'
    | 'custom';

/**
 * Map categories to VS Code codicon names
 */
export const categoryIcons: Record<SkillCategory, string> = {
    'localization': 'globe',
    'testing': 'beaker',
    'security': 'shield',
    'architecture': 'server',
    'performance': 'dashboard',
    'code-quality': 'checklist',
    'devops': 'gear',
    'documentation': 'book',
    'debugging': 'bug',
    'refactoring': 'tools',
    'custom': 'file-text'
};

/**
 * Represents a skill item
 */
export interface Skill {
    id: string;
    name: string;
    path: string;
    description?: string;
    category?: SkillCategory;
    version?: string;
    tags?: string[];
}

/**
 * Messages sent FROM extension TO webview
 */
export type ExtensionMessage =
    | { command: 'updateSkills'; skills: Skill[] }
    | { command: 'updateFavorites'; favorites: string[] }
    | { command: 'setLoading'; isLoading: boolean }
    | { command: 'showError'; error: string };

/**
 * Messages sent FROM webview TO extension
 */
export type WebviewMessage =
    | { command: 'requestSkills' }
    | { command: 'searchSkills'; query: string }
    | { command: 'openSkill'; skillPath: string }
    | { command: 'requestFavorites' }
    | { command: 'toggleFavorite'; skillId: string };
