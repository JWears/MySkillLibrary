/**
 * Skill types — re-exported from @lexis/shared-types (single source of truth).
 *
 * Using `export type` guarantees these are fully erased at compile time,
 * so the compiled output has no runtime reference to the shared-types package.
 * This avoids any npm symlink issues during Azure Functions deployment.
 */
export type { Skill, PersonalSkillInput, SkillCategory } from '@lexis/shared-types';
