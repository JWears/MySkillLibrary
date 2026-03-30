import { Skill } from '../../types';

/**
 * Mock skills data for testing
 */
export const mockSkills: Skill[] = [
    {
        id: 'angular-standards',
        name: 'Angular Component Standards',
        path: '/skills/angular-component-standards.md',
        description: 'LexisNexis Angular conventions',
        category: 'architecture',
        version: '1.0.0',
        tags: ['angular', 'components', 'standards']
    },
    {
        id: 'code-review',
        name: 'Code Review Checklist',
        path: '/skills/code-review-checklist.md',
        description: 'PR review standards',
        category: 'code-quality',
        version: '2.1.0',
        tags: ['review', 'checklist']
    },
    {
        id: 'localization',
        name: 'Localization Guardrail',
        path: '/skills/localization-guardrail.md',
        description: 'RESX localization patterns',
        category: 'localization',
        tags: ['i18n', 'resx']
    }
];

/**
 * Single skill for simple tests
 */
export const mockSkill: Skill = mockSkills[0];

/**
 * Skill without optional fields
 */
export const minimalSkill: Skill = {
    id: 'minimal-skill',
    name: 'Minimal Skill',
    path: '/skills/minimal.md'
};
