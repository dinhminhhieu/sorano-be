import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseBoolPipe,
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
import { SkillType } from '@prisma/client';
import { CoursesService } from './courses.service';
import { CourseDto } from './dto/course.dto';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';

@ApiTags('courses')
@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách course đang published' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiQuery({ name: 'skill', required: false, enum: SkillType })
  @ApiQuery({ name: 'isFeatured', required: false, type: Boolean })
  @ApiPaginatedResponse(CourseDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('levelId') levelId?: string,
    @Query('skill') skill?: SkillType,
    @Query('isFeatured', new DefaultValuePipe(undefined), ParseBoolPipe)
    isFeatured?: boolean,
  ) {
    return this.coursesService.findPublished({
      page,
      limit,
      search,
      levelId,
      skill,
      isFeatured,
    });
  }

  @Get('slug/:slug')
  @ApiOperation({
    summary: 'Chi tiết course theo slug, kèm units + lesson preview',
  })
  @ApiSuccessResponse(CourseDto)
  findBySlug(@Param('slug') slug: string) {
    return this.coursesService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết course theo ID' })
  @ApiSuccessResponse(CourseDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.coursesService.findById(id);
  }
}
