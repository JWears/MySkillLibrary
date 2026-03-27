/**
 * Simple frontmatter parser for skill metadata
 * 
 * TEMPORARY SOLUTION: This parser will be replaced when we implement
 * the database API in v4. Metadata will then be stored directly in
 * the database rather than parsed from markdown files.
 * 
 * Supports a limited subset of YAML-like syntax:
 * - Simple key: value pairs
 * - Arrays in [item1, item2] format
 */

export interface SkillMetadata {
    title?: string;
    category?: string;
    version?: string;
    tags?: string[];
}

export interface ParsedSkill {
    metadata: SkillMetadata;
    content: string;
}

/**
 * Parse frontmatter from skill markdown content
 * @param content Raw markdown file content
 * @returns Parsed metadata and content without frontmatter
 */
export function parseSkillFrontmatter(content: string): ParsedSkill {
    // Match content between --- markers at start of file
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
    const match = content.match(frontmatterRegex);

    if (!match) {
        // No frontmatter found, return content as-is with empty metadata
        return { metadata: {}, content };
    }

    const [, frontmatter, body] = match;
    const metadata: SkillMetadata = {};

    // Parse each line of frontmatter
    for (const line of frontmatter.split('\n')) {
        const colonIndex = line.indexOf(':');
        if (colonIndex === -1) continue;

        const key = line.substring(0, colonIndex).trim();
        const value = line.substring(colonIndex + 1).trim();

        if (!key || !value) continue;

        switch (key) {
            case 'title':
                metadata.title = value;
                break;
            case 'category':
                metadata.category = value.toLowerCase();
                break;
            case 'version':
                metadata.version = value;
                break;
            case 'tags':
                metadata.tags = parseTagsArray(value);
                break;
            // Silently ignore unknown keys for forward compatibility
        }
    }

    return { metadata, content: body };
}

/**
 * Parse tags from [tag1, tag2, tag3] format
 */
function parseTagsArray(value: string): string[] {
    const match = value.match(/^\[(.*)\]$/);
    if (!match) {
        // Single tag without brackets
        return value ? [value.trim()] : [];
    }

    return match[1]
        .split(',')
        .map(tag => tag.trim().toLowerCase())
        .filter(tag => tag.length > 0);
}
