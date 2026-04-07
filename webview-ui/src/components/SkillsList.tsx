import { Skill } from '../types';
import { SkillItem } from './SkillItem';
import { CollapsibleSection } from './CollapsibleSection';

/**
 * Props for SkillsList component
 */
interface SkillsListProps {
    /** Enterprise skills (from files) */
    skills: Skill[];
    /** Personal skills (from globalState) */
    personalSkills: Skill[];
    onSkillClick: (skill: Skill) => void;
    isFavorite: (skillId: string) => boolean;
    onToggleFavorite: (skillId: string) => void;
    showFavoritesOnly: boolean;
    /** Called when edit is clicked on a personal skill */
    onEditSkill: (skill: Skill) => void;
    /** Called when delete is clicked on a personal skill */
    onDeleteSkill: (skillId: string) => void;
}

/**
 * List of skills organized into collapsible sections
 * - My Skills (personal)
 * - Enterprise Skills (from files)
 */
export const SkillsList = ({ 
    skills, 
    personalSkills,
    onSkillClick,
    isFavorite,
    onToggleFavorite,
    showFavoritesOnly,
    onEditSkill,
    onDeleteSkill
}: SkillsListProps) => {
    // Filter skills based on favorites
    const displayedPersonal = showFavoritesOnly
        ? personalSkills.filter(skill => isFavorite(skill.id))
        : personalSkills;

    const displayedEnterprise = showFavoritesOnly
        ? skills.filter(skill => isFavorite(skill.id))
        : skills;

    const totalDisplayed = displayedPersonal.length + displayedEnterprise.length;

    // Show empty state only when both sections are empty
    if (totalDisplayed === 0) {
        return (
            <div className="empty-state">
                <span className={`codicon codicon-${showFavoritesOnly ? 'star-empty' : 'info'}`} />
                <p>{showFavoritesOnly ? 'No favorite skills yet' : 'No skills found'}</p>
            </div>
        );
    }

    return (
        <div className="skills-list-container">
            {/* Personal Skills Section */}
            {(displayedPersonal.length > 0 || !showFavoritesOnly) && (
                <CollapsibleSection
                    title="My Skills"
                    count={displayedPersonal.length}
                    defaultExpanded={true}
                >
                    {displayedPersonal.length > 0 ? (
                        <ul className="skills-list">
                            {displayedPersonal.map((skill) => (
                                <SkillItem
                                    key={skill.id}
                                    skill={skill}
                                    onClick={() => onSkillClick(skill)}
                                    isFavorite={isFavorite(skill.id)}
                                    onToggleFavorite={() => onToggleFavorite(skill.id)}
                                    onEdit={() => onEditSkill(skill)}
                                    onDelete={() => onDeleteSkill(skill.id)}
                                />
                            ))}
                        </ul>
                    ) : (
                        <div className="empty-section">
                            <span className="codicon codicon-add" />
                            <p>Click + to create your first personal skill</p>
                        </div>
                    )}
                </CollapsibleSection>
            )}

            {/* Enterprise Skills Section */}
            <CollapsibleSection
                title="Enterprise Skills"
                count={displayedEnterprise.length}
                defaultExpanded={true}
            >
                {displayedEnterprise.length > 0 ? (
                    <ul className="skills-list">
                        {displayedEnterprise.map((skill) => (
                            <SkillItem
                                key={skill.id}
                                skill={skill}
                                onClick={() => onSkillClick(skill)}
                                isFavorite={isFavorite(skill.id)}
                                onToggleFavorite={() => onToggleFavorite(skill.id)}
                            />
                        ))}
                    </ul>
                ) : (
                    <div className="empty-section">
                        <span className="codicon codicon-info" />
                        <p>No enterprise skills match your search</p>
                    </div>
                )}
            </CollapsibleSection>
        </div>
    );
};
