import React from 'react';

interface FavoriteButtonProps {
    isFavorite: boolean;
    onToggle: () => void;
}

/**
 * Star button to toggle favorite status
 * 
 * Uses stopPropagation to prevent the click from
 * bubbling up to the parent SkillItem's onClick
 */
export const FavoriteButton = ({ isFavorite, onToggle }: FavoriteButtonProps) => {
    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Don't trigger skill item click
        onToggle();
    };

    return (
        <button
            className={`favorite-btn ${isFavorite ? 'is-favorite' : ''}`}
            onClick={handleClick}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
            <span className={`codicon ${isFavorite ? 'codicon-star-full' : 'codicon-star-empty'}`} />
        </button>
    );
};
