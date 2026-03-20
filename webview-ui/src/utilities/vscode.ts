import { WebviewMessage } from '../types';

/**
 * Type definition for the VS Code API available in webviews
 */
interface VSCodeAPI {
    postMessage: (message: WebviewMessage) => void;
    getState: <T>() => T | undefined;
    setState: <T>(state: T) => void;
}

/**
 * Wrapper class for the VS Code webview API
 * Provides type-safe access to postMessage, getState, and setState
 */
class VSCodeWrapper {
    private readonly vscodeApi: VSCodeAPI;

    constructor() {
        // acquireVsCodeApi is injected by VS Code into the webview
        // It can only be called once, so we store the result
        // @ts-ignore - acquireVsCodeApi is provided by VS Code
        this.vscodeApi = acquireVsCodeApi();
    }

    /**
     * Send a message to the extension
     */
    public postMessage(message: WebviewMessage): void {
        this.vscodeApi.postMessage(message);
    }

    /**
     * Get persisted state (survives webview being hidden)
     */
    public getState<T>(): T | undefined {
        return this.vscodeApi.getState();
    }

    /**
     * Persist state (survives webview being hidden)
     */
    public setState<T>(state: T): void {
        this.vscodeApi.setState(state);
    }
}

// Export singleton instance
export const vscode = new VSCodeWrapper();
