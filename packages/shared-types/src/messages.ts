import { Skill, PersonalSkillInput } from './skill';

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
    | { command: 'syncStatusChanged'; status: 'syncing' | 'synced' | 'error' };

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
    | { command: 'deletePersonalSkill'; skillId: string };

// Re-export with shorter aliases for convenience in webview
export type ExtensionMessage = ExtensionToWebviewMessage;
export type WebviewMessage = WebviewToExtensionMessage;
