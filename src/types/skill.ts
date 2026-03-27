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
 * @see https://code.visualstudio.com/api/references/icons-in-labels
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
    /** Unique identifier */
    id: string;
    /** Display name */
    name: string;
    /** File path to the skill markdown */
    path: string;
    /** Optional description */
    description?: string;
    /** Skill category */
    category?: SkillCategory;
    /** Version string (e.g., "1.0.0") */
    version?: string;
    /** Searchable tags */
    tags?: string[];
}

/**
 * Messages sent FROM extension TO webview
 */
export type ExtensionToWebviewMessage =
    | { command: 'updateSkills'; skills: Skill[] }
    | { command: 'updateFavorites'; favorites: string[] }
    | { command: 'setLoading'; isLoading: boolean }
    | { command: 'showError'; error: string };

/**
 * Messages sent FROM webview TO extension
 */
export type WebviewToExtensionMessage =
    | { command: 'requestSkills' }
    | { command: 'searchSkills'; query: string }
    | { command: 'openSkill'; skillPath: string }
    | { command: 'requestFavorites' }
    | { command: 'toggleFavorite'; skillId: string };
