import { Global, Module } from '@nestjs/common';
import { AppDatabaseService } from './database.service.js';

@Global()
@Module({
  providers: [AppDatabaseService],
  exports: [AppDatabaseService]
})
export class DatabaseModule {}
