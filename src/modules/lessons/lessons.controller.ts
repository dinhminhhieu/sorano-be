import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { LessonType, SkillType } from '@prisma/client';
import { LessonsService } from './lessons.service';
import { LessonDto } from './dto/lesson.dto';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';

@ApiTags('lessons')
@ApiBearerAuth()
@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách lesson active (filter unitId/type/skill)',
  })
  @ApiQuery({ name: 'unitId', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, enum: LessonType })
  @ApiQuery({ name: 'skill', required: false, enum: SkillType })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiPaginatedResponse(LessonDto)
  findAll(
    @Query('unitId') unitId?: string,
    @Query('type') type?: LessonType,
    @Query('skill') skill?: SkillType,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.lessonsService.findAll({
      unitId,
      type,
      skill,
      page,
      limit,
      onlyPublished: true,
    });
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Chi tiết lesson kèm lessonResources. (Enrollment check sẽ bổ sung sau)',
  })
  @ApiSuccessResponse(LessonDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonsService.findById(id);
  }
}
