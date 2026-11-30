import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

/**
 * Mock window.matchMedia
 * Required for @vscode/webview-ui-toolkit which uses matchMedia for styling
 */
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
    }))
});

/**
 * Mock VS Code API
 * 
 * The `acquireVsCodeApi` function is injected by VS Code into webviews.
 * We need to mock it for testing since tests don't run inside VS Code.
 */
export const mockVsCodeApi = {
    postMessage: vi.fn(),
    getState: vi.fn(() => undefined),
    setState: vi.fn()
};

// Mock the global acquireVsCodeApi function
(globalThis as any).acquireVsCodeApi = vi.fn(() => mockVsCodeApi);

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();
});
