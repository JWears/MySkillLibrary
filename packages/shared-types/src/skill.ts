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
