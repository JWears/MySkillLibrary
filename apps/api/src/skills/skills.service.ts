import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { PersonalSkillInput, Skill } from '@skill-library/shared-types';
import { AppDatabaseService } from '../database/database.service.js';
import type { CreateSkillDto, UpdateSkillDto } from './skill.dto.js';

@Injectable()
export class SkillsService {
  constructor(@Inject(AppDatabaseService) private readonly database: AppDatabaseService) {}

  async getAll(userId: string): Promise<{ skills: Skill[] }> {
    return { skills: await this.database.getAllSkills(userId) };
  }

  async getById(id: string, userId: string): Promise<{ skill: Skill }> {
    const skill = await this.database.getSkillById(id, userId);
    if (!skill) {
      throw new NotFoundException('Skill not found');
    }
    return { skill };
  }

  async create(input: CreateSkillDto, userId: string): Promise<{ skill: Skill }> {
    const skill = await this.database.createSkill(input as PersonalSkillInput, userId);
    return { skill };
  }

  async update(id: string, input: UpdateSkillDto, userId: string): Promise<{ skill: Skill }> {
    const skill = await this.database.updateSkill(id, input, userId);
    if (!skill) {
      throw new NotFoundException('Skill not found');
    }
    return { skill };
  }

  async remove(id: string, userId: string): Promise<void> {
    if (!await this.database.deleteSkill(id, userId)) {
      throw new NotFoundException('Skill not found');
    }
  }

  async marketplace(): Promise<{ skills: Skill[] }> {
    return { skills: await this.database.getMarketplaceSkills() };
  }
}
