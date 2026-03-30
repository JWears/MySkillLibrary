import { render, screen, fireEvent } from '@testing-library/react';
import { FavoriteButton } from './FavoriteButton';

describe('FavoriteButton', () => {
    it('renders correct star icon based on favorite state', () => {
        const { rerender } = render(<FavoriteButton isFavorite={false} onToggle={() => {}} />);
        expect(document.querySelector('.codicon-star-empty')).toBeInTheDocument();

        rerender(<FavoriteButton isFavorite={true} onToggle={() => {}} />);
        expect(document.querySelector('.codicon-star-full')).toBeInTheDocument();
    });

    it('has accessible label describing the action', () => {
        const { rerender } = render(<FavoriteButton isFavorite={false} onToggle={() => {}} />);
        expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Add to favorites');

        rerender(<FavoriteButton isFavorite={true} onToggle={() => {}} />);
        expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Remove from favorites');
    });

    it('calls onToggle and stops propagation when clicked', () => {
        const onToggle = vi.fn();
        const parentClick = vi.fn();

        render(
            <div onClick={parentClick}>
                <FavoriteButton isFavorite={false} onToggle={onToggle} />
            </div>
        );

        fireEvent.click(screen.getByRole('button'));

        expect(onToggle).toHaveBeenCalledTimes(1);
        expect(parentClick).not.toHaveBeenCalled();
    });
});
