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
    /** Whether this is a personal skill (vs enterprise) */
    isPersonal?: boolean;
    /** Full markdown content (for personal skills) */
    content?: string;
}

/**
 * Messages sent FROM extension TO webview
 */
export type ExtensionMessage =
    | { command: 'updateSkills'; skills: Skill[] }
    | { command: 'updateFavorites'; favorites: string[] }
    | { command: 'updatePersonalSkills'; skills: Skill[] }
    | { command: 'setLoading'; isLoading: boolean }
    | { command: 'showError'; error: string };

/**
 * Data required to create a new personal skill
 */
export type PersonalSkillInput = Omit<Skill, 'id' | 'path' | 'isPersonal'>;

/**
 * Messages sent FROM webview TO extension
 */
export type WebviewMessage =
    | { command: 'requestSkills' }
    | { command: 'searchSkills'; query: string }
    | { command: 'openSkill'; skillPath: string }
    | { command: 'openPersonalSkill'; skillId: string }
    | { command: 'requestFavorites' }
    | { command: 'toggleFavorite'; skillId: string }
    | { command: 'requestPersonalSkills' }
    | { command: 'createPersonalSkill'; skill: PersonalSkillInput }
    | { command: 'updatePersonalSkill'; skill: Skill }
    | { command: 'deletePersonalSkill'; skillId: string };
