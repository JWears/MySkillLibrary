import { Skill } from '../types';

/**
 * Props for SkillItem component
 */
interface SkillItemProps {
    skill: Skill;
    onClick: () => void;
}

/**
 * Individual skill item in the list
 * 
 * React Concept: Simple Presentational Component
 * - Only receives props and renders UI
 * - No internal state (stateless)
 * - Similar to Angular's "dumb" components
 */
export const SkillItem = ({ skill, onClick }: SkillItemProps) => {
    /**
     * JSX Event Handling:
     * - onClick={onClick} passes the function reference
     * - React automatically calls it on click
     * - Use onClick={() => doSomething(arg)} to pass arguments
     */
    return (
        <li className="skill-item" onClick={onClick}>
            <span className="skill-icon codicon codicon-file-text" />
            <span className="skill-name">{skill.name}</span>
        </li>
    );
};
