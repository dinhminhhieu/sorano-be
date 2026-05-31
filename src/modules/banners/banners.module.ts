import { Module } from '@nestjs/common';
import { BannersAdminController } from './banners.admin.controller';
import { BannersService } from './banners.service';

@Module({
  controllers: [BannersAdminController],
  providers: [BannersService],
  exports: [BannersService],
})
export class BannersModule {}
