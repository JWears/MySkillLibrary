import { CosmosClient, Container, Database } from '@azure/cosmos';
import type { Skill } from '../types/skill.js';

/**
 * Cosmos DB Service
 * 
 * Handles all interactions with Azure Cosmos DB.
 * Manages connections to containers and provides CRUD operations.
 */
export class CosmosService {
    private client: CosmosClient;
    private database: Database;
    private skillsContainer: Container;
    private usersContainer: Container;
    private favoritesContainer: Container;

    constructor() {
        const endpoint = process.env.COSMOS_ENDPOINT!;
        const key = process.env.COSMOS_KEY!;
        const databaseId = process.env.COSMOS_DATABASE || 'lexis-skills';

        if (!endpoint || !key) {
            throw new Error('COSMOS_ENDPOINT and COSMOS_KEY must be set in environment variables');
        }

        this.client = new CosmosClient({ endpoint, key });
        this.database = this.client.database(databaseId);
        
        // Initialize container references
        this.skillsContainer = this.database.container('skills');
        this.usersContainer = this.database.container('users');
        this.favoritesContainer = this.database.container('favorites');
    }

    /**
     * Skills container operations
     */
    async getAllSkills(userId?: string): Promise<Skill[]> {
        const querySpec = userId
            ? {
                query: 'SELECT * FROM c WHERE c.userId = @userId OR c.isPublic = true',
                parameters: [{ name: '@userId', value: userId }]
            }
            : {
                query: 'SELECT * FROM c WHERE c.isPublic = true'
            };

        const { resources } = await this.skillsContainer.items.query<Skill>(querySpec).fetchAll();
        return resources;
    }

    async getSkillById(id: string, userId?: string): Promise<Skill | null> {
        if (!userId) {
            return null;
        }
        try {
            const { resource } = await this.skillsContainer.item(id, userId).read<Skill>();
            return resource || null;
        } catch (error: any) {
            if (error.code === 404) {
                return null;
            }
            throw error;
        }
    }

    async createSkill(skill: Omit<Skill, 'id'>, userId: string): Promise<Skill> {
        const newSkill: Skill & { userId: string; createdAt: string; updatedAt: string } = {
            ...skill,
            id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
            userId,
            isPersonal: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        } as any;

        const { resource } = await this.skillsContainer.items.create(newSkill);
        return resource!;
    }

    async updateSkill(id: string, updates: Partial<Skill>, userId: string): Promise<Skill | null> {
        const existing = await this.getSkillById(id, userId);
        if (!existing) {
            return null;
        }

        const updated = {
            ...existing,
            ...updates,
            id, // Ensure ID doesn't change
            updatedAt: new Date().toISOString()
        } as any;

        const { resource } = await this.skillsContainer.item(id, userId).replace(updated);
        return resource || null;
    }

    async deleteSkill(id: string, userId: string): Promise<boolean> {
        try {
            await this.skillsContainer.item(id, userId).delete();
            return true;
        } catch (error: any) {
            if (error.code === 404) {
                return false;
            }
            throw error;
        }
    }

    /**
     * Get marketplace skills (public, approved only)
     */
    async getMarketplaceSkills(): Promise<Skill[]> {
        const querySpec = {
            query: 'SELECT * FROM c WHERE c.isPublic = true AND c.reviewStatus = @status',
            parameters: [{ name: '@status', value: 'approved' }]
        };

        const { resources } = await this.skillsContainer.items.query<Skill>(querySpec).fetchAll();
        return resources;
    }

    /**
     * Favorites operations
     */
    async getFavorites(userId: string): Promise<string[]> {
        try {
            const { resource } = await this.favoritesContainer.item(userId, userId).read<{ favorites: string[] }>();
            return resource?.favorites || [];
        } catch (error: any) {
            if (error.code === 404) {
                return [];
            }
            throw error;
        }
    }

    async syncFavorites(userId: string, favorites: string[]): Promise<string[]> {
        const doc = {
            id: userId,
            userId,
            favorites,
            updatedAt: new Date().toISOString()
        };

        await this.favoritesContainer.items.upsert(doc);
        return favorites;
    }

    /**
     * User profile operations
     */
    async getUserProfile(userId: string): Promise<{ id: string; name?: string; email?: string } | null> {
        try {
            const { resource } = await this.usersContainer.item(userId, userId).read();
            return resource || null;
        } catch (error: any) {
            if (error.code === 404) {
                return null;
            }
            throw error;
        }
    }

    async createOrUpdateUser(userId: string, profile: { name?: string; email?: string }): Promise<void> {
        const doc = {
            id: userId,
            userId,
            ...profile,
            updatedAt: new Date().toISOString()
        };

        await this.usersContainer.items.upsert(doc);
    }
}

// Singleton instance
let cosmosService: CosmosService;

export function getCosmosService(): CosmosService {
    if (!cosmosService) {
        cosmosService = new CosmosService();
    }
    return cosmosService;
}
