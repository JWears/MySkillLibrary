/**
 * Represents a skill item
 */
export interface Skill {
    id: string;
    name: string;
    path: string;
    description?: string;
}

/**
 * Messages sent FROM extension TO webview
 */
export type ExtensionMessage =
    | { command: 'updateSkills'; skills: Skill[] }
    | { command: 'setLoading'; isLoading: boolean }
    | { command: 'showError'; error: string };

/**
 * Messages sent FROM webview TO extension
 */
export type WebviewMessage =
    | { command: 'requestSkills' }
    | { command: 'searchSkills'; query: string }
    | { command: 'openSkill'; skillPath: string };
