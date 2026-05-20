import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReadingPassagesService } from './reading-passages.service';
import { ReadingPassageDto } from './dto/reading-passage.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('reading-passages')
@ApiBearerAuth()
@Controller('reading-passages')
export class ReadingPassagesController {
  constructor(
    private readonly readingPassagesService: ReadingPassagesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách reading passage đang active (filter optional)',
  })
  @ApiSuccessResponse(ReadingPassageDto, { isArray: true })
  findAll(
    @Query('levelId') levelId?: string,
    @Query('topicId') topicId?: string,
  ) {
    return this.readingPassagesService.findPublished(levelId, topicId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết reading passage theo ID' })
  @ApiSuccessResponse(ReadingPassageDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.readingPassagesService.findById(id);
  }
}
