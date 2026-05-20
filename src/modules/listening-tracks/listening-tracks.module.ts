import { Module } from '@nestjs/common';
import { ListeningTracksController } from './listening-tracks.controller';
import { ListeningTracksAdminController } from './listening-tracks.admin.controller';
import { ListeningTracksService } from './listening-tracks.service';

@Module({
  controllers: [ListeningTracksController, ListeningTracksAdminController],
  providers: [ListeningTracksService],
  exports: [ListeningTracksService],
})
export class ListeningTracksModule {}
