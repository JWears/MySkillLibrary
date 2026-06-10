/**
 * Shared Types
 * 
 * Types shared between the extension and webview.
 * Keep in sync with webview-ui/src/types/shared.ts
 */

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
    /** File path to the skill markdown (empty for personal skills) */
    path: string;
    /** Optional description */
    description?: string;
    /** Skill category */
    category?: SkillCategory;
    /** Version string (e.g., "1.0.0") */
    version?: string;
    /** Searchable tags */
    tags?: string[];
    /** Whether this is a personal skill (vs enterprise) */
    isPersonal?: boolean;
    /** Full markdown content (for personal skills) */
    content?: string;
    
    // Database fields (v4)
    /** User ID who created/owns this skill */
    userId?: string;
    /** Timestamp when created (ISO 8601) */
    createdAt?: string;
    /** Timestamp when last updated (ISO 8601) */
    updatedAt?: string;
    /** Whether this skill is publicly visible */
    isPublic?: boolean;
    /** Review/approval status for marketplace */
    reviewStatus?: 'draft' | 'pending' | 'approved' | 'rejected';
    /** Sync status (local state) */
    syncStatus?: 'synced' | 'pending' | 'conflict' | 'error';
}

/**
 * Data required to create a new personal skill
 * Omits fields that are auto-generated (id, path, isPersonal, database metadata)
 */
export type PersonalSkillInput = Omit<Skill, 'id' | 'path' | 'isPersonal' | 'userId' | 'createdAt' | 'updatedAt' | 'syncStatus'>;

/**
 * Auth status sent to webview
 */
export interface AuthStatus {
    /** Whether the user is currently authenticated */
    isAuthenticated: boolean;
    /** User's display name (from GitHub) */
    userName?: string;
    /** User's unique ID (github-xxxxx) */
    userId?: string;
}

/**
 * Messages sent FROM extension TO webview
 * 
 * These are responses and updates pushed from the extension host
 * to the React webview via postMessage.
 */
export type ExtensionToWebviewMessage =
    | { command: 'updateSkills'; skills: Skill[] }
    | { command: 'updateFavorites'; favorites: string[] }
    | { command: 'updatePersonalSkills'; skills: Skill[] }
    | { command: 'setLoading'; isLoading: boolean }
    | { command: 'showError'; error: string }
    | { command: 'syncStatusChanged'; status: 'syncing' | 'synced' | 'error' }
    | { command: 'updateAuthStatus'; auth: AuthStatus };

/**
 * Messages sent FROM webview TO extension
 * 
 * These are requests and actions sent from the React webview
 * to the extension host via postMessage.
 */
export type WebviewToExtensionMessage =
    | { command: 'requestSkills' }
    | { command: 'searchSkills'; query: string }
    | { command: 'openSkill'; skillPath: string }
    | { command: 'openPersonalSkill'; skillId: string }
    | { command: 'requestFavorites' }
    | { command: 'toggleFavorite'; skillId: string }
    | { command: 'requestPersonalSkills' }
    | { command: 'createPersonalSkill'; skill: PersonalSkillInput }
    | { command: 'updatePersonalSkill'; skill: Skill }
    | { command: 'deletePersonalSkill'; skillId: string }
    | { command: 'signIn' }
    | { command: 'signOut' }
    | { command: 'requestAuthStatus' };

// Re-export with shorter aliases for convenience
export type ExtensionMessage = ExtensionToWebviewMessage;
export type WebviewMessage = WebviewToExtensionMessage;
