import { Skill } from '../types';
import { SkillItem } from './SkillItem';

/**
 * Props for SkillsList component
 */
interface SkillsListProps {
    skills: Skill[];
    onSkillClick: (skillPath: string) => void;
    isFavorite: (skillId: string) => boolean;
    onToggleFavorite: (skillId: string) => void;
    showFavoritesOnly: boolean;
}

/**
 * List of skills with favorites filtering and empty state handling
 */
export const SkillsList = ({ 
    skills, 
    onSkillClick,
    isFavorite,
    onToggleFavorite,
    showFavoritesOnly
}: SkillsListProps) => {
    // Filter to favorites only if enabled
    const displayedSkills = showFavoritesOnly
        ? skills.filter(skill => isFavorite(skill.id))
        : skills;

    if (displayedSkills.length === 0) {
        return (
            <div className="empty-state">
                <span className={`codicon codicon-${showFavoritesOnly ? 'star-empty' : 'info'}`} />
                <p>{showFavoritesOnly ? 'No favorite skills yet' : 'No skills found'}</p>
            </div>
        );
    }

    return (
        <ul className="skills-list">
            {displayedSkills.map((skill) => (
                <SkillItem
                    key={skill.id}
                    skill={skill}
                    onClick={() => onSkillClick(skill.path)}
                    isFavorite={isFavorite(skill.id)}
                    onToggleFavorite={() => onToggleFavorite(skill.id)}
                />
            ))}
        </ul>
    );
};
