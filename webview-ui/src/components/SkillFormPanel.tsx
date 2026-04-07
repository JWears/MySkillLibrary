import { Skill, PersonalSkillInput } from '../types';
import { SkillForm } from './SkillForm';

interface SkillFormPanelProps {
    /** Whether the panel is visible */
    isOpen: boolean;
    /** Existing skill to edit, or undefined for create mode */
    editingSkill?: Skill;
    /** Called when a skill is created/updated */
    onSubmit: (skill: PersonalSkillInput) => void;
    /** Called when panel should close */
    onClose: () => void;
}

/**
 * Slide-down panel containing the skill form
 * 
 * Wraps SkillForm with:
 * - Header showing create/edit mode
 * - Slide-down animation (CSS)
 * - Close handling
 */
export function SkillFormPanel({ 
    isOpen, 
    editingSkill, 
    onSubmit, 
    onClose 
}: SkillFormPanelProps) {
    if (!isOpen) {
        return null;
    }

    const isEditMode = !!editingSkill;

    const handleSubmit = (skill: PersonalSkillInput) => {
        onSubmit(skill);
        onClose();
    };

    return (
        <div className="skill-form-panel">
            <div className="skill-form-panel-header">
                <span className="codicon codicon-edit"></span>
                <span>{isEditMode ? 'Edit Personal Skill' : 'New Personal Skill'}</span>
            </div>
            <SkillForm
                skill={editingSkill}
                onSubmit={handleSubmit}
                onCancel={onClose}
            />
        </div>
    );
}
