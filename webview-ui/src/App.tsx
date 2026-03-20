import { SearchBox, SkillsList } from './components';
import { useSkills } from './hooks/useSkills';
import './App.css';

/**
 * Root App Component
 * 
 * React Concept: Component Composition
 * - Build UI by combining smaller components
 * - Data flows DOWN via props (parent → child)
 * - Events flow UP via callbacks (child → parent)
 * - Similar to Angular's component tree
 */
function App() {
    /**
     * React Concept: Custom Hooks
     * - useSkills() encapsulates all skills logic
     * - Returns state and handlers we need
     * - Keeps App component clean and focused on UI
     */
    const { skills, isLoading, error, handleSearch, handleSkillClick } = useSkills();

    /**
     * React Concept: Conditional Rendering
     * - Loading state: show spinner
     * - Error state: show error message
     * - Success state: show skills list
     * 
     * Using ternary operators and && for conditionals
     */
    return (
        <main className="app">
            {/* Search box is always visible */}
            <SearchBox onSearch={handleSearch} />

            {/* Content area with loading/error/content states */}
            <div className="content">
                {isLoading ? (
                    // Loading state
                    <div className="loading">
                        <span className="codicon codicon-loading codicon-modifier-spin" />
                        <span>Loading skills...</span>
                    </div>
                ) : error ? (
                    // Error state
                    <div className="error">
                        <span className="codicon codicon-error" />
                        <span>{error}</span>
                    </div>
                ) : (
                    // Success state - show skills list
                    <SkillsList skills={skills} onSkillClick={handleSkillClick} />
                )}
            </div>
        </main>
    );
}

export default App;
