import { Module } from '@nestjs/common';
import { AppVersionsController } from './app-versions.controller';
import { AppVersionsAdminController } from './app-versions.admin.controller';
import { AppVersionsService } from './app-versions.service';

@Module({
  controllers: [AppVersionsController, AppVersionsAdminController],
  providers: [AppVersionsService],
  exports: [AppVersionsService],
})
export class AppVersionsModule {}
