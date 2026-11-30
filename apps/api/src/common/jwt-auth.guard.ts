import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AuthenticatedRequest } from './authenticated-user.js';

interface TokenPayload {
  sub: string;
  name: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(@Inject(JwtService) private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException({ error: 'Authentication required', code: 'NO_TOKEN' });
    }
    if (!authorization.startsWith('Bearer ')) {
      throw new UnauthorizedException({
        error: 'Invalid authorization format. Use: Bearer <token>',
        code: 'INVALID_FORMAT'
      });
    }

    try {
      const payload = await this.jwt.verifyAsync<TokenPayload>(authorization.slice(7), {
        issuer: 'skill-library-api'
      });
      (request as AuthenticatedRequest).user = { userId: payload.sub, name: payload.name };
      return true;
    } catch (error) {
      const expired = error instanceof Error && error.name === 'TokenExpiredError';
      throw new UnauthorizedException({
        error: expired ? 'Token has expired' : 'Invalid token',
        code: expired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN'
      });
    }
  }
}
