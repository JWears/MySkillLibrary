import { Skill, SkillCategory, categoryIcons } from '../types';
import { FavoriteButton } from './FavoriteButton';

/**
 * Props for SkillItem component
 */
interface SkillItemProps {
    skill: Skill;
    onClick: () => void;
    isFavorite: boolean;
    onToggleFavorite: () => void;
}

/**
 * Get the codicon class for a category
 */
const getCategoryIcon = (category?: SkillCategory): string => {
    const iconName = category ? categoryIcons[category] : categoryIcons['custom'];
    return `codicon codicon-${iconName}`;
};

/**
 * Individual skill item in the list
 * 
 * Displays:
 * - Category icon (dynamic based on category)
 * - Skill name
 * - Favorite button
 * - Category label and version
 * - Tags (if present)
 */
export const SkillItem = ({ skill, onClick, isFavorite, onToggleFavorite }: SkillItemProps) => {
    const category = skill.category ?? 'custom';
    
    return (
        <li className="skill-item" onClick={onClick}>
            <div className="skill-header">
                <span className={`skill-icon ${getCategoryIcon(skill.category)}`} />
                <span className="skill-name">{skill.name}</span>
                <FavoriteButton isFavorite={isFavorite} onToggle={onToggleFavorite} />
            </div>
            
            <div className="skill-meta">
                <span className="skill-category">{category}</span>
                {skill.version && (
                    <span className="skill-version">v{skill.version}</span>
                )}
            </div>
            
            {skill.tags && skill.tags.length > 0 && (
                <div className="skill-tags">
                    {skill.tags.map(tag => (
                        <span key={tag} className="skill-tag">{tag}</span>
                    ))}
                </div>
            )}
        </li>
    );
};
