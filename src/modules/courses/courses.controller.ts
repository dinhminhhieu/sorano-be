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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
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
