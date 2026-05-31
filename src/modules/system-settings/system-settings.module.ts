import { Module } from '@nestjs/common';
import { SystemSettingsAdminController } from './system-settings.admin.controller';
import { SystemSettingsService } from './system-settings.service';

@Module({
  controllers: [SystemSettingsAdminController],
  providers: [SystemSettingsService],
  exports: [SystemSettingsService],
})
export class SystemSettingsModule {}
