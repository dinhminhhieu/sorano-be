import { Module } from '@nestjs/common';
import { FaqsAdminController } from './faqs.admin.controller';
import { FaqsService } from './faqs.service';

@Module({
  controllers: [FaqsAdminController],
  providers: [FaqsService],
  exports: [FaqsService],
})
export class FaqsModule {}
