import { useState, useCallback } from 'react';
import { AuthHeader, SearchBox, SkillsList, SkillFormPanel } from './components';
import { useSkills } from './hooks/useSkills';
import { useFavorites } from './hooks/useFavorites';
import { usePersonalSkills } from './hooks/usePersonalSkills';
import { useSyncStatus } from './hooks/useSyncStatus';
import { useAuth } from './hooks/useAuth';
import { Skill, PersonalSkillInput } from './types';

/**
 * Root App Component
 * 
 * Combines useSkills, useFavorites, usePersonalSkills, and useSyncStatus hooks to provide:
 * - Searchable skills list (enterprise + personal)
 * - Favorites filtering
 * - Personal skill CRUD operations
 * - Cloud sync status indicators
 */
function App() {
    // Enterprise skills data and handlers
    const { skills, isLoading, error, handleSearch, handleSkillClick, handlePersonalSkillClick } = useSkills();
    
    // Favorites state and handlers
    const { 
        showFavoritesOnly, 
        toggleFavoritesFilter,
        toggleFavorite, 
        isFavorite 
    } = useFavorites();

    // Personal skills CRUD
    const {
        personalSkills,
        createSkill,
        updateSkill,
        deleteSkill,
        getSkillById
    } = usePersonalSkills();

    // Cloud sync status
    const { syncStatus } = useSyncStatus();

    // Authentication state
    const { isAuthenticated, userName, signIn, signOut } = useAuth();

    // Form panel state
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingSkillId, setEditingSkillId] = useState<string | null>(null);

    // Get the skill being edited (if any)
    const editingSkill = editingSkillId ? getSkillById(editingSkillId) : undefined;

    /**
     * Open form panel for creating a new skill
     */
    const handleAddClick = useCallback(() => {
        setEditingSkillId(null);
        setIsFormOpen(true);
    }, []);

    /**
     * Open form panel for editing an existing skill
     */
    const handleEditSkill = useCallback((skill: Skill) => {
        setEditingSkillId(skill.id);
        setIsFormOpen(true);
    }, []);

    /**
     * Close the form panel
     */
    const handleFormClose = useCallback(() => {
        setIsFormOpen(false);
        setEditingSkillId(null);
    }, []);

    /**
     * Handle form submission (create or update)
     */
    const handleFormSubmit = useCallback((input: PersonalSkillInput) => {
        if (editingSkillId && editingSkill) {
            // Update existing skill
            updateSkill({
                ...editingSkill,
                ...input
            });
        } else {
            // Create new skill
            createSkill(input);
        }
    }, [editingSkillId, editingSkill, updateSkill, createSkill]);

    /**
     * Handle skill click - open preview
     * Routes to appropriate handler based on skill type
     */
    const handleSkillItemClick = useCallback((skill: Skill) => {
        if (skill.isPersonal) {
            // Personal skills use virtual document preview
            handlePersonalSkillClick(skill.id);
        } else if (skill.path) {
            // Enterprise skills open the file directly
            handleSkillClick(skill.path);
        }
    }, [handleSkillClick, handlePersonalSkillClick]);

    return (
        <main className="app">
            {/* Auth header - sign in/out and user info */}
            <AuthHeader
                isAuthenticated={isAuthenticated}
                userName={userName}
                onSignIn={signIn}
                onSignOut={signOut}
            />

            {/* Search box with favorites filter and add button */}
            <SearchBox 
                onSearch={handleSearch}
                showFavoritesOnly={showFavoritesOnly}
                onToggleFavoritesFilter={toggleFavoritesFilter}
                onAddClick={handleAddClick}
            />

            {/* Sync status indicator */}
            {syncStatus !== 'idle' && (
                <div className={`sync-indicator sync-indicator--${syncStatus}`}>
                    {syncStatus === 'syncing' && (
                        <>
                            <span className="codicon codicon-sync codicon-modifier-spin" />
                            <span>Syncing...</span>
                        </>
                    )}
                    {syncStatus === 'synced' && (
                        <>
                            <span className="codicon codicon-check" />
                            <span>Synced</span>
                        </>
                    )}
                    {syncStatus === 'error' && (
                        <>
                            <span className="codicon codicon-warning" />
                            <span>Sync failed</span>
                        </>
                    )}
                </div>
            )}

            {/* Slide-down form panel */}
            <SkillFormPanel
                isOpen={isFormOpen}
                editingSkill={editingSkill}
                onSubmit={handleFormSubmit}
                onClose={handleFormClose}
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
                        personalSkills={personalSkills}
                        onSkillClick={handleSkillItemClick}
                        isFavorite={isFavorite}
                        onToggleFavorite={toggleFavorite}
                        showFavoritesOnly={showFavoritesOnly}
                        onEditSkill={handleEditSkill}
                        onDeleteSkill={deleteSkill}
                    />
                )}
            </div>
        </main>
    );
}

export default App;
