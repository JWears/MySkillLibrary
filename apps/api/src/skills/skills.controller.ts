import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  UseGuards
} from '@nestjs/common';
import { CurrentUser, type AuthenticatedUser } from '../common/authenticated-user.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { CreateSkillDto, UpdateSkillDto } from './skill.dto.js';
import { SkillsService } from './skills.service.js';

@Controller('skills')
@UseGuards(JwtAuthGuard)
export class SkillsController {
  constructor(@Inject(SkillsService) private readonly skills: SkillsService) {}

  @Get()
  getAll(@CurrentUser() user: AuthenticatedUser): Promise<object> {
    return this.skills.getAll(user.userId);
  }

  @Get(':id')
  getById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser): Promise<object> {
    return this.skills.getById(id, user.userId);
  }

  @Post()
  create(@Body() body: CreateSkillDto, @CurrentUser() user: AuthenticatedUser): Promise<object> {
    return this.skills.create(body, user.userId);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateSkillDto,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<object> {
    return this.skills.update(id, body, user.userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser): Promise<void> {
    return this.skills.remove(id, user.userId);
  }
}

@Controller('marketplace')
export class MarketplaceController {
  constructor(@Inject(SkillsService) private readonly skills: SkillsService) {}

  @Get()
  getMarketplace(): Promise<object> {
    return this.skills.marketplace();
  }
}
