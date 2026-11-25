import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { AppDatabaseService } from '../database/database.service.js';
import { CurrentUser, type AuthenticatedUser } from '../common/authenticated-user.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { SyncFavoritesDto } from './favorites.dto.js';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(@Inject(AppDatabaseService) private readonly database: AppDatabaseService) {}

  @Get()
  async get(@CurrentUser() user: AuthenticatedUser): Promise<object> {
    return { favorites: await this.database.getFavorites(user.userId) };
  }

  @Post()
  async sync(@Body() body: SyncFavoritesDto, @CurrentUser() user: AuthenticatedUser): Promise<object> {
    return { favorites: await this.database.syncFavorites(user.userId, body.favorites) };
  }
}
