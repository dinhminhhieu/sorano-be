import { Module } from '@nestjs/common';
import { DifficultiesController } from './difficulties.controller';
import { DifficultiesAdminController } from './difficulties.admin.controller';
import { DifficultiesService } from './difficulties.service';

@Module({
  controllers: [DifficultiesController, DifficultiesAdminController],
  providers: [DifficultiesService],
  exports: [DifficultiesService],
})
export class DifficultiesModule {}
