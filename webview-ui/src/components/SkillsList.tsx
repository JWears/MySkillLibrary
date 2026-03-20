import { Skill } from '../types';
import { SkillItem } from './SkillItem';

/**
 * Props for SkillsList component
 */
interface SkillsListProps {
    skills: Skill[];
    onSkillClick: (skillPath: string) => void;
}

/**
 * List of skills with empty state handling
 * 
 * React Concept: Rendering Lists
 * - Use JavaScript's .map() method
 * - Each item MUST have a unique "key" prop
 * - key helps React track which items changed
 * - Similar to Angular's *ngFor with trackBy
 */
export const SkillsList = ({ skills, onSkillClick }: SkillsListProps) => {
    /**
     * React Concept: Conditional Rendering
     * - Use JavaScript expressions, not directives
     * - && operator: render if condition is true
     * - Ternary: condition ? ifTrue : ifFalse
     * - Similar to Angular's *ngIf but with plain JS
     */
    if (skills.length === 0) {
        return (
            <div className="empty-state">
                <span className="codicon codicon-info" />
                <p>No skills found</p>
            </div>
        );
    }

    return (
        <ul className="skills-list">
            {/**
             * .map() transforms each skill into a SkillItem component
             * 
             * key={skill.id} is REQUIRED - React uses it to:
             * - Track which items were added/removed/reordered
             * - Optimize re-renders (like Angular's trackBy)
             */}
            {skills.map((skill) => (
                <SkillItem
                    key={skill.id}
                    skill={skill}
                    onClick={() => onSkillClick(skill.path)}
                />
            ))}
        </ul>
    );
};
