import * as fs from 'fs';
import * as path from 'path';
import { Skill, SkillCategory, categoryIcons } from '../types';
import { parseSkillFrontmatter } from '../utils/frontmatterParser';

/**
 * Service for loading and searching skills
 * 
 * Handles all skill-related operations:
 * - Loading skills from the skills folder
 * - Parsing frontmatter metadata
 * - Searching/filtering skills
 * 
 * In v4 (database), this can be extended to fetch from API
 * while maintaining backward compatibility with local files.
 */
export class SkillsService {
    private _skillsPath: string;
    private _cachedSkills: Skill[] | null = null;

    constructor(extensionPath: string) {
        this._skillsPath = path.join(extensionPath, 'skills');
    }

    /**
     * Load all skills from the skills folder
     * Results are cached until invalidate() is called
     */
    loadSkills(): Skill[] {
        // Return cached if available
        if (this._cachedSkills) {
            return this._cachedSkills;
        }

        if (!fs.existsSync(this._skillsPath)) {
            return [];
        }

        try {
            const files = fs.readdirSync(this._skillsPath);
            const skills: Skill[] = [];

            for (const file of files) {
                if (file.endsWith('.md')) {
                    const filePath = path.join(this._skillsPath, file);
                    const stat = fs.statSync(filePath);

                    if (stat.isFile()) {
                        const skill = this._parseSkillFile(file, filePath);
                        if (skill) {
                            skills.push(skill);
                        }
                    }
                }
            }

            this._cachedSkills = skills.sort((a, b) => a.name.localeCompare(b.name));
            return this._cachedSkills;
        } catch (error) {
            console.error('Error loading skills:', error);
            return [];
        }
    }

    /**
     * Search skills by query
     * Searches in name, category, and tags
     */
    searchSkills(query: string): Skill[] {
        const skills = this.loadSkills();
        
        if (!query.trim()) {
            return skills;
        }

        const lowerQuery = query.toLowerCase();
        return skills.filter(skill => {
            // Search in name
            if (skill.name.toLowerCase().includes(lowerQuery)) {
                return true;
            }
            // Search in category
            if (skill.category?.toLowerCase().includes(lowerQuery)) {
                return true;
            }
            // Search in tags
            if (skill.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))) {
                return true;
            }
            return false;
        });
    }

    /**
     * Get a single skill by ID
     */
    getSkillById(skillId: string): Skill | undefined {
        return this.loadSkills().find(s => s.id === skillId);
    }

    /**
     * Invalidate cache to force reload on next access
     */
    invalidateCache(): void {
        this._cachedSkills = null;
    }

    /**
     * Parse a skill file and extract metadata
     */
    private _parseSkillFile(filename: string, filePath: string): Skill | null {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const { metadata } = parseSkillFrontmatter(content);

            return {
                id: filename.replace(/\.md$/, ''),
                name: metadata.title ?? this._formatSkillName(filename),
                path: filePath,
                category: this._validateCategory(metadata.category),
                version: metadata.version,
                tags: metadata.tags ?? []
            };
        } catch (error) {
            console.error(`Error parsing skill file ${filename}:`, error);
            return null;
        }
    }

    /**
     * Validate category string and return valid SkillCategory or 'custom'
     */
    private _validateCategory(category: string | undefined): SkillCategory {
        const validCategories = Object.keys(categoryIcons) as SkillCategory[];
        
        if (category && validCategories.includes(category as SkillCategory)) {
            return category as SkillCategory;
        }
        return 'custom';
    }

    /**
     * Format filename to display name (fallback when no title in frontmatter)
     */
    private _formatSkillName(filename: string): string {
        return filename
            .replace('.md', '')
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
}
