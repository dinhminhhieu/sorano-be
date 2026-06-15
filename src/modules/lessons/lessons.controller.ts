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
  @ApiQuery({ name: 'typeId', required: false, type: String })
  @ApiQuery({ name: 'skillId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiPaginatedResponse(LessonDto)
  findAll(
    @Query('unitId') unitId?: string,
    @Query('typeId') typeId?: string,
    @Query('skillId') skillId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.lessonsService.findAll({
      unitId,
      typeId,
      skillId,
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
