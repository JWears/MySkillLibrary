import { useState } from 'react';
import {
    VSCodeTextField,
    VSCodeButton,
    VSCodeDropdown,
    VSCodeOption,
    VSCodeTextArea
} from '@vscode/webview-ui-toolkit/react';
import { Skill, SkillCategory, PersonalSkillInput } from '../types';

/**
 * All available skill categories for the dropdown
 */
const CATEGORIES: SkillCategory[] = [
    'architecture',
    'code-quality',
    'debugging',
    'devops',
    'documentation',
    'localization',
    'performance',
    'refactoring',
    'security',
    'testing',
    'custom'
];

interface SkillFormProps {
    /** Existing skill to edit, or undefined for create mode */
    skill?: Skill;
    /** Called when form is submitted with valid data */
    onSubmit: (skill: PersonalSkillInput) => void;
    /** Called when cancel button is clicked */
    onCancel: () => void;
}

/**
 * Form for creating/editing personal skills
 * 
 * ## React Form Concepts Demonstrated:
 * 
 * 1. **Controlled Inputs**: Each input has `value={state}` and `onChange={setState}`
 *    - React controls the input value, not the DOM
 *    - This gives us full control over validation and submission
 * 
 * 2. **Individual useState per field**: Simple approach for small forms
 *    - Alternative: single object state with spread operator
 *    - Alternative: useReducer for complex validation
 * 
 * 3. **Form Submission**: `onSubmit` with `e.preventDefault()`
 *    - Prevents page refresh (default browser behavior)
 *    - We handle submission in JavaScript instead
 * 
 * 4. **Validation**: Check required fields before submit
 *    - Simple boolean checks
 *    - Could extend to show error messages per field
 */
export function SkillForm({ skill, onSubmit, onCancel }: SkillFormProps) {
    // Individual state for each form field
    // Initialize with existing skill data (edit mode) or defaults (create mode)
    const [name, setName] = useState(skill?.name ?? '');
    const [category, setCategory] = useState<SkillCategory>(skill?.category ?? 'custom');
    const [tags, setTags] = useState(skill?.tags?.join(', ') ?? '');
    const [content, setContent] = useState(skill?.content ?? '');
    const [version, setVersion] = useState(skill?.version ?? '1.0.0');

    // Validation state
    const [errors, setErrors] = useState<{ name?: string; content?: string }>({});

    /**
     * Validate the form and return true if valid
     */
    const validate = (): boolean => {
        const newErrors: typeof errors = {};

        if (!name.trim()) {
            newErrors.name = 'Title is required';
        }

        if (!content.trim()) {
            newErrors.content = 'Content is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /**
     * Handle form submission
     */
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault(); // Prevent browser's default form submission

        if (!validate()) {
            return;
        }

        // Parse comma-separated tags into array
        const parsedTags = tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);

        // Build skill input object
        const skillInput: PersonalSkillInput = {
            name: name.trim(),
            category,
            tags: parsedTags.length > 0 ? parsedTags : undefined,
            content: content.trim(),
            version: version.trim() || undefined
        };

        onSubmit(skillInput);
    };

    const isEditMode = !!skill;

    return (
        <form className="skill-form" onSubmit={handleSubmit}>
            <div className="form-field">
                <label htmlFor="skill-name">Title *</label>
                <VSCodeTextField
                    id="skill-name"
                    value={name}
                    onInput={(e) => setName((e.target as HTMLInputElement).value)}
                    placeholder="My Custom Skill"
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-field">
                <label htmlFor="skill-category">Category</label>
                <VSCodeDropdown
                    id="skill-category"
                    value={category}
                    onChange={(e) => setCategory((e.target as HTMLSelectElement).value as SkillCategory)}
                >
                    {CATEGORIES.map(cat => (
                        <VSCodeOption key={cat} value={cat}>
                            {cat.replace('-', ' ')}
                        </VSCodeOption>
                    ))}
                </VSCodeDropdown>
            </div>

            <div className="form-field">
                <label htmlFor="skill-tags">Tags (comma-separated)</label>
                <VSCodeTextField
                    id="skill-tags"
                    value={tags}
                    onInput={(e) => setTags((e.target as HTMLInputElement).value)}
                    placeholder="react, hooks, testing"
                />
            </div>

            <div className="form-field">
                <label htmlFor="skill-version">Version</label>
                <VSCodeTextField
                    id="skill-version"
                    value={version}
                    onInput={(e) => setVersion((e.target as HTMLInputElement).value)}
                    placeholder="1.0.0"
                />
            </div>

            <div className="form-field">
                <label htmlFor="skill-content">Content (Markdown) *</label>
                <VSCodeTextArea
                    id="skill-content"
                    value={content}
                    onInput={(e) => setContent((e.target as HTMLTextAreaElement).value)}
                    placeholder="# My Skill&#10;&#10;## Purpose&#10;Describe what this skill helps accomplish...&#10;&#10;## Instructions&#10;1. Step one&#10;2. Step two"
                    rows={12}
                    resize="vertical"
                />
                {errors.content && <span className="form-error">{errors.content}</span>}
            </div>

            <div className="form-actions">
                <VSCodeButton appearance="secondary" type="button" onClick={onCancel}>
                    Cancel
                </VSCodeButton>
                <VSCodeButton appearance="primary" type="submit">
                    {isEditMode ? 'Save Changes' : 'Create Skill'}
                </VSCodeButton>
            </div>
        </form>
    );
}
