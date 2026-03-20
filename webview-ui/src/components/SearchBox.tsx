import { useState } from 'react';
import { VSCodeTextField } from '@vscode/webview-ui-toolkit/react';

/**
 * Props interface for SearchBox
 * 
 * React Concept: Props
 * - Props are how you pass data to child components
 * - Similar to Angular's @Input()
 * - Defined as TypeScript interface
 */
interface SearchBoxProps {
    /** Callback when search query changes */
    onSearch: (query: string) => void;
    /** Placeholder text */
    placeholder?: string;
}

/**
 * Search input component using VS Code UI Toolkit
 * 
 * React Concept: Functional Component
 * - A function that returns JSX
 * - Props are passed as the first parameter
 * - Destructuring { onSearch, placeholder } extracts props
 */
export const SearchBox = ({ onSearch, placeholder = 'Search skills...' }: SearchBoxProps) => {
    // Local state for the input value
    // useState returns [value, setValue]
    const [value, setValue] = useState('');

    /**
     * Handle input changes
     * 
     * React Concept: Event Handling
     * - Events use camelCase (onInput vs Angular's (input))
     * - Handler receives the event object
     * - VS Code toolkit uses native DOM events
     */
    const handleInput = (e: Event | React.FormEvent<HTMLElement>) => {
        const target = e.target as HTMLInputElement;
        const newValue = target.value;
        
        // Update local state
        setValue(newValue);
        
        // Call parent's callback
        onSearch(newValue);
    };

    /**
     * JSX: JavaScript XML
     * - Looks like HTML but compiles to JavaScript
     * - Use className instead of class
     * - Embed expressions with {curly braces}
     */
    return (
        <div className="search-box">
            <VSCodeTextField
                placeholder={placeholder}
                value={value}
                onInput={handleInput}
                className="search-input"
            >
                {/* Slot for icon - VS Code toolkit pattern */}
                <span slot="start" className="codicon codicon-search" />
            </VSCodeTextField>
        </div>
    );
};
