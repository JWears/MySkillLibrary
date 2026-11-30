import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { AppDatabaseService } from '../database/database.service.js';

@Controller()
export class HealthController {
  constructor(@Inject(AppDatabaseService) private readonly database: AppDatabaseService) {}

  @Get('health')
  health(): object {
    return { status: 'ok' };
  }

  @Get('ready')
  async ready(): Promise<object> {
    try {
      await this.database.ping();
      return { status: 'ready' };
    } catch {
      throw new ServiceUnavailableException('Database is unavailable');
    }
  }
}
