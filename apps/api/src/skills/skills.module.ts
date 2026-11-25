import { Module } from '@nestjs/common';
import { MarketplaceController, SkillsController } from './skills.controller.js';
import { SkillsService } from './skills.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [SkillsController, MarketplaceController],
  providers: [SkillsService]
})
export class SkillsModule {}
