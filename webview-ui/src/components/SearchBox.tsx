import { useState } from 'react';
import { VSCodeTextField, VSCodeButton } from '@vscode/webview-ui-toolkit/react';

/**
 * Props interface for SearchBox
 */
interface SearchBoxProps {
    /** Callback when search query changes */
    onSearch: (query: string) => void;
    /** Placeholder text */
    placeholder?: string;
    /** Whether to show only favorites */
    showFavoritesOnly: boolean;
    /** Callback to toggle favorites filter */
    onToggleFavoritesFilter: () => void;
}

/**
 * Search input component with favorites filter toggle
 */
export const SearchBox = ({ 
    onSearch, 
    placeholder = 'Search skills...',
    showFavoritesOnly,
    onToggleFavoritesFilter
}: SearchBoxProps) => {
    const [value, setValue] = useState('');

    const handleInput = (e: Event | React.FormEvent<HTMLElement>) => {
        const target = e.target as HTMLInputElement;
        const newValue = target.value;
        setValue(newValue);
        onSearch(newValue);
    };

    return (
        <div className="search-box">
            <div className="search-row">
                <VSCodeTextField
                    placeholder={placeholder}
                    value={value}
                    onInput={handleInput}
                    className="search-input"
                >
                    <span slot="start" className="codicon codicon-search" />
                </VSCodeTextField>
                <VSCodeButton
                    appearance={showFavoritesOnly ? 'primary' : 'secondary'}
                    onClick={onToggleFavoritesFilter}
                    title={showFavoritesOnly ? 'Show all skills' : 'Show favorites only'}
                    className="favorites-filter-btn"
                >
                    <span className={`codicon ${showFavoritesOnly ? 'codicon-star-full' : 'codicon-star-empty'}`} />
                </VSCodeButton>
            </div>
        </div>
    );
};
