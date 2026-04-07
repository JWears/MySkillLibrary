import { render, screen, fireEvent } from '@testing-library/react';
import { SkillsList } from './SkillsList';
import { mockSkills } from './../test/fixtures/skills';

describe('SkillsList', () => {
    const defaultProps = {
        skills: mockSkills,
        personalSkills: [],
        onSkillClick: vi.fn(),
        isFavorite: vi.fn(() => false),
        onToggleFavorite: vi.fn(),
        showFavoritesOnly: false,
        onEditSkill: vi.fn(),
        onDeleteSkill: vi.fn()
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders enterprise skills in collapsible section', () => {
        render(<SkillsList {...defaultProps} />);
        expect(screen.getByText('Enterprise Skills')).toBeInTheDocument();
        expect(screen.getByText('Angular Component Standards')).toBeInTheDocument();
    });

    it('shows empty state when no skills and no personal skills', () => {
        render(<SkillsList {...defaultProps} skills={[]} personalSkills={[]} showFavoritesOnly={true} />);
        expect(screen.getByText('No favorite skills yet')).toBeInTheDocument();
    });

    it('filters to only favorited skills when showFavoritesOnly is true', () => {
        const isFavorite = vi.fn((id: string) => id === 'angular-standards');
        render(<SkillsList {...defaultProps} showFavoritesOnly={true} isFavorite={isFavorite} />);
        expect(screen.getByText('Angular Component Standards')).toBeInTheDocument();
        expect(screen.queryByText('Code Review Checklist')).not.toBeInTheDocument();
    });

    it('calls onSkillClick with skill when clicked', () => {
        const onSkillClick = vi.fn();
        render(<SkillsList {...defaultProps} onSkillClick={onSkillClick} />);
        fireEvent.click(screen.getByText('Angular Component Standards').closest('li')!);
        expect(onSkillClick).toHaveBeenCalledWith(mockSkills[0]);
    });
});
