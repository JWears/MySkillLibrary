import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './auth.dto.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { CurrentUser, type AuthenticatedUser } from '../common/authenticated-user.js';

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() body: LoginDto): Promise<object> {
    return this.auth.login(body.githubToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthenticatedUser): object {
    return { user: { id: user.userId, name: user.name } };
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  refresh(@CurrentUser() user: AuthenticatedUser): Promise<object> {
    return this.auth.refresh(user);
  }
}
