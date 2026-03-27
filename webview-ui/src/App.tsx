import { SearchBox, SkillsList } from './components';
import { useSkills } from './hooks/useSkills';
import { useFavorites } from './hooks/useFavorites';
import './App.css';

/**
 * Root App Component
 * 
 * Combines useSkills and useFavorites hooks to provide
 * a searchable, filterable skills list with favorites support.
 */
function App() {
    // Skills data and handlers
    const { skills, isLoading, error, handleSearch, handleSkillClick } = useSkills();
    
    // Favorites state and handlers
    const { 
        showFavoritesOnly, 
        toggleFavoritesFilter,
        toggleFavorite, 
        isFavorite 
    } = useFavorites();

    return (
        <main className="app">
            {/* Search box with favorites filter toggle */}
            <SearchBox 
                onSearch={handleSearch}
                showFavoritesOnly={showFavoritesOnly}
                onToggleFavoritesFilter={toggleFavoritesFilter}
            />

            {/* Content area with loading/error/content states */}
            <div className="content">
                {isLoading ? (
                    <div className="loading">
                        <span className="codicon codicon-loading codicon-modifier-spin" />
                        <span>Loading skills...</span>
                    </div>
                ) : error ? (
                    <div className="error">
                        <span className="codicon codicon-error" />
                        <span>{error}</span>
                    </div>
                ) : (
                    <SkillsList 
                        skills={skills} 
                        onSkillClick={handleSkillClick}
                        isFavorite={isFavorite}
                        onToggleFavorite={toggleFavorite}
                        showFavoritesOnly={showFavoritesOnly}
                    />
                )}
            </div>
        </main>
    );
}

export default App;
