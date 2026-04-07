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
    /** Called when edit button is clicked (only shown for personal skills) */
    onEdit?: () => void;
    /** Called when delete button is clicked (only shown for personal skills) */
    onDelete?: () => void;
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
 * - Action buttons (favorite, edit/delete for personal skills)
 * - Category label and version
 * - Tags (if present)
 */
export const SkillItem = ({ 
    skill, 
    onClick, 
    isFavorite, 
    onToggleFavorite,
    onEdit,
    onDelete
}: SkillItemProps) => {
    const category = skill.category ?? 'custom';
    const isPersonal = skill.isPersonal;

    /**
     * Handle edit button click
     * Uses stopPropagation to prevent triggering the item's onClick
     */
    const handleEditClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onEdit?.();
    };

    /**
     * Handle delete button click
     * Uses stopPropagation to prevent triggering the item's onClick
     */
    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete?.();
    };
    
    return (
        <li className={`skill-item ${isPersonal ? 'skill-item--personal' : ''}`} onClick={onClick}>
            <div className="skill-header">
                <span className={`skill-icon ${getCategoryIcon(skill.category)}`} />
                <span className="skill-name">{skill.name}</span>
                <div className="skill-actions">
                    {isPersonal && (
                        <>
                            <button
                                className="skill-action-btn"
                                onClick={handleEditClick}
                                title="Edit skill"
                                aria-label="Edit skill"
                            >
                                <span className="codicon codicon-edit" />
                            </button>
                            <button
                                className="skill-action-btn skill-action-btn--danger"
                                onClick={handleDeleteClick}
                                title="Delete skill"
                                aria-label="Delete skill"
                            >
                                <span className="codicon codicon-trash" />
                            </button>
                        </>
                    )}
                    <FavoriteButton isFavorite={isFavorite} onToggle={onToggleFavorite} />
                </div>
            </div>
            
            <div className="skill-meta">
                {isPersonal && <span className="skill-badge">Personal</span>}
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
