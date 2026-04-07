import { render, screen } from '@testing-library/react';
import App from './App';
import { mockSkills } from './test/fixtures/skills';

vi.mock('./hooks/useSkills', () => ({ useSkills: vi.fn() }));
vi.mock('./hooks/useFavorites', () => ({ useFavorites: vi.fn() }));

import { useSkills } from './hooks/useSkills';
import { useFavorites } from './hooks/useFavorites';

const mockUseSkills = vi.mocked(useSkills);
const mockUseFavorites = vi.mocked(useFavorites);

describe('App', () => {
    const defaultSkillsReturn = {
        skills: mockSkills,
        isLoading: false,
        error: null,
        handleSearch: vi.fn(),
        handleSkillClick: vi.fn(),
        handlePersonalSkillClick: vi.fn()
    };

    const defaultFavoritesReturn = {
        favorites: [],
        showFavoritesOnly: false,
        setShowFavoritesOnly: vi.fn(),
        toggleFavorite: vi.fn(),
        toggleFavoritesFilter: vi.fn(),
        isFavorite: vi.fn(() => false)
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockUseSkills.mockReturnValue(defaultSkillsReturn);
        mockUseFavorites.mockReturnValue(defaultFavoritesReturn);
    });

    it('shows loading state with spinner', () => {
        mockUseSkills.mockReturnValue({ ...defaultSkillsReturn, isLoading: true, skills: [] });
        render(<App />);
        expect(screen.getByText('Loading skills...')).toBeInTheDocument();
    });

    it('shows error message when error occurs', () => {
        mockUseSkills.mockReturnValue({ ...defaultSkillsReturn, error: 'Failed to load skills' });
        render(<App />);
        expect(screen.getByText('Failed to load skills')).toBeInTheDocument();
    });

    it('renders skills list when loaded', () => {
        render(<App />);
        expect(screen.getByText('Angular Component Standards')).toBeInTheDocument();
        expect(screen.getByText('Code Review Checklist')).toBeInTheDocument();
    });

    it('filters to favorites only when showFavoritesOnly is true', () => {
        const isFavorite = vi.fn((id: string) => id === 'angular-standards');
        mockUseFavorites.mockReturnValue({ ...defaultFavoritesReturn, showFavoritesOnly: true, isFavorite });
        render(<App />);
        expect(screen.getByText('Angular Component Standards')).toBeInTheDocument();
        expect(screen.queryByText('Code Review Checklist')).not.toBeInTheDocument();
    });
});
