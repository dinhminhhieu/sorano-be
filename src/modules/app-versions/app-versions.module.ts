import { Module } from '@nestjs/common';
import { AppVersionsAdminController } from './app-versions.admin.controller';
import { AppVersionsService } from './app-versions.service';

@Module({
  controllers: [AppVersionsAdminController],
  providers: [AppVersionsService],
  exports: [AppVersionsService],
})
export class AppVersionsModule {}
