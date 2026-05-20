import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TopicsService } from './topics.service';
import { TopicDto } from './dto/topic.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('topics')
@ApiBearerAuth()
@Controller('topics')
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách topic đang active' })
  @ApiSuccessResponse(TopicDto, { isArray: true })
  findAll() {
    return this.topicsService.findPublished();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Chi tiết topic theo slug (SEO-friendly URL)' })
  @ApiSuccessResponse(TopicDto)
  findBySlug(@Param('slug') slug: string) {
    return this.topicsService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết topic theo ID' })
  @ApiSuccessResponse(TopicDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.topicsService.findById(id);
  }
}
