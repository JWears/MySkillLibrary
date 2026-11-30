import type { PersonalSkillInput, Skill, SkillCategory } from '@skill-library/shared-types';
import { createPrismaClient, type SkillLibraryPrismaClient } from './client.js';

type ReviewStatus = NonNullable<Skill['reviewStatus']>;

interface SkillRecord {
  id: string;
  userId: string;
  name: string;
  path: string;
  description: string | null;
  category: string | null;
  version: string | null;
  tags: string[];
  isPersonal: boolean;
  content: string | null;
  isPublic: boolean;
  reviewStatus: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseService {
  readonly client: SkillLibraryPrismaClient;

  constructor(databaseUrl: string) {
    if (!databaseUrl) {
      throw new Error('DATABASE_URL must be configured');
    }
    this.client = createPrismaClient(databaseUrl);
  }

  async connect(): Promise<void> {
    await this.client.$connect();
  }

  async disconnect(): Promise<void> {
    await this.client.$disconnect();
  }

  async ping(): Promise<void> {
    await this.client.$queryRaw`SELECT 1`;
  }

  async getAllSkills(userId: string): Promise<Skill[]> {
    const records = await this.client.skill.findMany({
      where: { OR: [{ userId }, { isPublic: true }] },
      orderBy: { name: 'asc' }
    });
    return records.map(toSkill);
  }

  async getSkillById(id: string, userId: string): Promise<Skill | null> {
    const record = await this.client.skill.findFirst({ where: { id, userId } });
    return record ? toSkill(record) : null;
  }

  async createSkill(input: PersonalSkillInput, userId: string): Promise<Skill> {
    const record = await this.client.skill.create({
      data: {
        id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        userId,
        name: input.name,
        path: '',
        description: input.description,
        category: input.category,
        version: input.version,
        tags: input.tags ?? [],
        isPersonal: true,
        content: input.content,
        isPublic: input.isPublic ?? false,
        reviewStatus: input.reviewStatus
      }
    });
    return toSkill(record);
  }

  async updateSkill(id: string, updates: Partial<Skill>, userId: string): Promise<Skill | null> {
    const existing = await this.client.skill.findFirst({ where: { id, userId } });
    if (!existing) {
      return null;
    }

    const record = await this.client.skill.update({
      where: { id },
      data: {
        name: updates.name,
        description: updates.description,
        category: updates.category,
        version: updates.version,
        tags: updates.tags,
        content: updates.content,
        isPublic: updates.isPublic,
        reviewStatus: updates.reviewStatus
      }
    });
    return toSkill(record);
  }

  async deleteSkill(id: string, userId: string): Promise<boolean> {
    const result = await this.client.skill.deleteMany({ where: { id, userId } });
    return result.count > 0;
  }

  async getMarketplaceSkills(): Promise<Skill[]> {
    const records = await this.client.skill.findMany({
      where: { isPublic: true, reviewStatus: 'approved' },
      orderBy: { name: 'asc' }
    });
    return records.map(toSkill);
  }

  async getFavorites(userId: string): Promise<string[]> {
    const favorites = await this.client.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { skillId: true }
    });
    return favorites.map(({ skillId }) => skillId);
  }

  async syncFavorites(userId: string, favorites: string[]): Promise<string[]> {
    const uniqueFavorites = [...new Set(favorites)];
    await this.client.$transaction(async (transaction) => {
      await transaction.favorite.deleteMany({ where: { userId } });
      if (uniqueFavorites.length > 0) {
        await transaction.favorite.createMany({
          data: uniqueFavorites.map((skillId) => ({ userId, skillId }))
        });
      }
    });
    return uniqueFavorites;
  }

  async getUserProfile(userId: string): Promise<{ id: string; name?: string; email?: string } | null> {
    const user = await this.client.user.findUnique({ where: { id: userId } });
    if (!user) {
      return null;
    }
    return {
      id: user.id,
      ...(user.name ? { name: user.name } : {}),
      ...(user.email ? { email: user.email } : {})
    };
  }

  async createOrUpdateUser(userId: string, profile: { name?: string; email?: string }): Promise<void> {
    await this.client.user.upsert({
      where: { id: userId },
      create: { id: userId, name: profile.name, email: profile.email },
      update: { name: profile.name, email: profile.email }
    });
  }
}

function toSkill(record: SkillRecord): Skill {
  return {
    id: record.id,
    userId: record.userId,
    name: record.name,
    path: record.path,
    ...(record.description ? { description: record.description } : {}),
    ...(record.category ? { category: record.category as SkillCategory } : {}),
    ...(record.version ? { version: record.version } : {}),
    tags: record.tags,
    isPersonal: record.isPersonal,
    ...(record.content ? { content: record.content } : {}),
    isPublic: record.isPublic,
    ...(record.reviewStatus ? { reviewStatus: record.reviewStatus as ReviewStatus } : {}),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString()
  };
}
