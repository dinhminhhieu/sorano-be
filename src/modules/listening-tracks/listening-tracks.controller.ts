import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccentType } from '@prisma/client';
import { ListeningTracksService } from './listening-tracks.service';
import { ListeningTrackDto } from './dto/listening-track.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('listening-tracks')
@ApiBearerAuth()
@Controller('listening-tracks')
export class ListeningTracksController {
  constructor(
    private readonly listeningTracksService: ListeningTracksService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách listening track đang active (filter optional)',
  })
  @ApiSuccessResponse(ListeningTrackDto, { isArray: true })
  findAll(
    @Query('levelId') levelId?: string,
    @Query('topicId') topicId?: string,
    @Query('accent') accent?: AccentType,
  ) {
    return this.listeningTracksService.findPublished(levelId, topicId, accent);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết listening track theo ID' })
  @ApiSuccessResponse(ListeningTrackDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.listeningTracksService.findById(id);
  }
}
