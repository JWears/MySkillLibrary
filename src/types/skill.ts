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
}

/**
 * Messages sent FROM extension TO webview
 */
export type ExtensionToWebviewMessage =
    | { command: 'updateSkills'; skills: Skill[] }
    | { command: 'setLoading'; isLoading: boolean }
    | { command: 'showError'; error: string };

/**
 * Messages sent FROM webview TO extension
 */
export type WebviewToExtensionMessage =
    | { command: 'requestSkills' }
    | { command: 'searchSkills'; query: string }
    | { command: 'openSkill'; skillPath: string };
