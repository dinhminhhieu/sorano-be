import { Module } from '@nestjs/common';
import { ReadingPassagesController } from './reading-passages.controller';
import { ReadingPassagesAdminController } from './reading-passages.admin.controller';
import { ReadingPassagesService } from './reading-passages.service';

@Module({
  controllers: [ReadingPassagesController, ReadingPassagesAdminController],
  providers: [ReadingPassagesService],
  exports: [ReadingPassagesService],
})
export class ReadingPassagesModule {}
