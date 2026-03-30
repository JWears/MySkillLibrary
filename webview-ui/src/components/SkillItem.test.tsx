import { render, screen, fireEvent } from '@testing-library/react';
import { SkillItem } from './SkillItem';
import { mockSkill, minimalSkill } from './../test/fixtures/skills';

describe('SkillItem', () => {
    const defaultProps = {
        skill: mockSkill,
        onClick: vi.fn(),
        isFavorite: false,
        onToggleFavorite: vi.fn()
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders skill name, category, version, and tags', () => {
        render(<SkillItem {...defaultProps} />);
        expect(screen.getByText('Angular Component Standards')).toBeInTheDocument();
        expect(screen.getByText('architecture')).toBeInTheDocument();
        expect(screen.getByText('v1.0.0')).toBeInTheDocument();
        expect(screen.getByText('angular')).toBeInTheDocument();
    });

    it('renders minimal skill without optional fields', () => {
        render(<SkillItem {...defaultProps} skill={minimalSkill} />);
        expect(screen.getByText('Minimal Skill')).toBeInTheDocument();
        expect(screen.queryByText(/^v/)).not.toBeInTheDocument();
        expect(document.querySelector('.skill-tags')).not.toBeInTheDocument();
    });

    it('shows correct favorite icon based on isFavorite prop', () => {
        const { rerender } = render(<SkillItem {...defaultProps} isFavorite={false} />);
        expect(document.querySelector('.codicon-star-empty')).toBeInTheDocument();

        rerender(<SkillItem {...defaultProps} isFavorite={true} />);
        expect(document.querySelector('.codicon-star-full')).toBeInTheDocument();
    });

    it('calls onClick when item clicked, but not when favorite button clicked', () => {
        const onClick = vi.fn();
        const onToggleFavorite = vi.fn();
        render(<SkillItem {...defaultProps} onClick={onClick} onToggleFavorite={onToggleFavorite} />);

        fireEvent.click(screen.getByRole('listitem'));
        expect(onClick).toHaveBeenCalledTimes(1);

        onClick.mockClear();
        fireEvent.click(screen.getByRole('button'));
        expect(onToggleFavorite).toHaveBeenCalled();
        expect(onClick).not.toHaveBeenCalled();
    });
});
