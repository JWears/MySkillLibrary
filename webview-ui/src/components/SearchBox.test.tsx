import { render, fireEvent } from '@testing-library/react';
import { SearchBox } from './SearchBox';

describe('SearchBox', () => {
    const defaultProps = {
        onSearch: vi.fn(),
        showFavoritesOnly: false,
        onToggleFavoritesFilter: vi.fn(),
        onAddClick: vi.fn()
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders search input and favorites button', () => {
        render(<SearchBox {...defaultProps} />);
        expect(document.querySelector('vscode-text-field')).toBeInTheDocument();
        expect(document.querySelector('vscode-button')).toBeInTheDocument();
    });

    it('shows correct star icon based on showFavoritesOnly', () => {
        const { rerender } = render(<SearchBox {...defaultProps} showFavoritesOnly={false} />);
        expect(document.querySelector('.codicon-star-empty')).toBeInTheDocument();

        rerender(<SearchBox {...defaultProps} showFavoritesOnly={true} />);
        expect(document.querySelector('.codicon-star-full')).toBeInTheDocument();
    });

    it('calls onSearch when typing in search field', () => {
        const onSearch = vi.fn();
        render(<SearchBox {...defaultProps} onSearch={onSearch} />);

        const input = document.querySelector('vscode-text-field');
        const inputEvent = new Event('input', { bubbles: true });
        Object.defineProperty(inputEvent, 'target', { value: { value: 'angular' } });
        input!.dispatchEvent(inputEvent);

        expect(onSearch).toHaveBeenCalledWith('angular');
    });

    it('calls onToggleFavoritesFilter when favorites button clicked', () => {
        const onToggleFavoritesFilter = vi.fn();
        render(<SearchBox {...defaultProps} onToggleFavoritesFilter={onToggleFavoritesFilter} />);
        fireEvent.click(document.querySelector('vscode-button')!);
        expect(onToggleFavoritesFilter).toHaveBeenCalledTimes(1);
    });
});
