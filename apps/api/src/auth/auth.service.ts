import { Inject, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppDatabaseService } from '../database/database.service.js';
import type { AuthenticatedUser } from '../common/authenticated-user.js';

interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly expiresIn = 7 * 24 * 60 * 60;

  constructor(
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(AppDatabaseService) private readonly database: AppDatabaseService
  ) {}

  async login(githubToken: string): Promise<object> {
    const githubUser = await this.validateGitHubToken(githubToken);
    if (!githubUser) {
      throw new UnauthorizedException('Invalid GitHub token');
    }

    const userId = `github-${githubUser.id}`;
    const name = githubUser.name || githubUser.login;
    await this.database.createOrUpdateUser(userId, {
      name,
      ...(githubUser.email ? { email: githubUser.email } : {})
    });
    const token = await this.sign(userId, name);
    this.logger.log(`User authenticated: ${userId}`);

    return {
      token,
      user: { id: userId, name, username: githubUser.login },
      expiresIn: this.expiresIn
    };
  }

  async refresh(user: AuthenticatedUser): Promise<object> {
    return {
      token: await this.sign(user.userId, user.name),
      user: { id: user.userId, name: user.name },
      expiresIn: this.expiresIn
    };
  }

  private sign(userId: string, name: string): Promise<string> {
    return this.jwt.signAsync({ sub: userId, name });
  }

  private async validateGitHubToken(token: string): Promise<GitHubUser | null> {
    try {
      const response = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'SkillLibraryAPI/1.0'
        }
      });
      return response.ok ? await response.json() as GitHubUser : null;
    } catch {
      return null;
    }
  }
}
