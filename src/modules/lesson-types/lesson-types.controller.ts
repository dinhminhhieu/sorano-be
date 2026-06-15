import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LessonTypesService } from './lesson-types.service';
import { LessonTypeDto } from './dto/lesson-type.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('lesson-types')
@ApiBearerAuth()
@Controller('lesson-types')
export class LessonTypesController {
  constructor(private readonly lessonTypesService: LessonTypesService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách loại bài học đang active' })
  @ApiSuccessResponse(LessonTypeDto, { isArray: true })
  findAll() {
    return this.lessonTypesService.findPublished();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Chi tiết loại bài học theo slug' })
  @ApiSuccessResponse(LessonTypeDto)
  findBySlug(@Param('slug') slug: string) {
    return this.lessonTypesService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết loại bài học theo ID' })
  @ApiSuccessResponse(LessonTypeDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonTypesService.findById(id);
  }
}
