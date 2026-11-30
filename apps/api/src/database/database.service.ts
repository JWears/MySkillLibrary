import { Inject, Injectable, OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '@skill-library/data-access';

@Injectable()
export class AppDatabaseService extends DatabaseService implements OnModuleInit, OnApplicationShutdown {
  constructor(@Inject(ConfigService) config: ConfigService) {
    super(config.getOrThrow<string>('DATABASE_URL'));
  }

  async onModuleInit(): Promise<void> {
    await this.connect();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.disconnect();
  }
}
