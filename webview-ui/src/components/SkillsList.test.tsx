import { render, screen, fireEvent } from '@testing-library/react';
import { SkillsList } from './SkillsList';
import { mockSkills } from './../test/fixtures/skills';

describe('SkillsList', () => {
    const defaultProps = {
        skills: mockSkills,
        onSkillClick: vi.fn(),
        isFavorite: vi.fn(() => false),
        onToggleFavorite: vi.fn(),
        showFavoritesOnly: false
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders all skills', () => {
        render(<SkillsList {...defaultProps} />);
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        expect(screen.getByText('Angular Component Standards')).toBeInTheDocument();
    });

    it('shows empty state message when no skills', () => {
        render(<SkillsList {...defaultProps} skills={[]} />);
        expect(screen.getByText('No skills found')).toBeInTheDocument();
    });

    it('shows favorites empty state when filtering with no favorites', () => {
        render(<SkillsList {...defaultProps} showFavoritesOnly={true} />);
        expect(screen.getByText('No favorite skills yet')).toBeInTheDocument();
    });

    it('filters to only favorited skills when showFavoritesOnly is true', () => {
        const isFavorite = vi.fn((id: string) => id === 'angular-standards');
        render(<SkillsList {...defaultProps} showFavoritesOnly={true} isFavorite={isFavorite} />);
        expect(screen.getByText('Angular Component Standards')).toBeInTheDocument();
        expect(screen.queryByText('Code Review Checklist')).not.toBeInTheDocument();
    });

    it('calls onSkillClick with path when skill is clicked', () => {
        const onSkillClick = vi.fn();
        render(<SkillsList {...defaultProps} onSkillClick={onSkillClick} />);
        fireEvent.click(screen.getAllByRole('listitem')[0]);
        expect(onSkillClick).toHaveBeenCalledWith('/skills/angular-component-standards.md');
    });

    it('calls onToggleFavorite with skillId when favorite button clicked', () => {
        const onToggleFavorite = vi.fn();
        render(<SkillsList {...defaultProps} onToggleFavorite={onToggleFavorite} />);
        fireEvent.click(screen.getAllByRole('button')[0]);
        expect(onToggleFavorite).toHaveBeenCalledWith('angular-standards');
    });
});
