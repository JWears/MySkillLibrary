import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { AppDatabaseService } from '../database/database.service.js';
import { CurrentUser, type AuthenticatedUser } from '../common/authenticated-user.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(@Inject(AppDatabaseService) private readonly database: AppDatabaseService) {}

  @Get('me')
  async getMe(@CurrentUser() authenticated: AuthenticatedUser): Promise<object> {
    let user = await this.database.getUserProfile(authenticated.userId);
    if (!user) {
      await this.database.createOrUpdateUser(authenticated.userId, {
        name: authenticated.name,
        email: ''
      });
      user = { id: authenticated.userId, name: authenticated.name, email: '' };
    }
    return { user };
  }
}
