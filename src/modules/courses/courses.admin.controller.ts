import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseDto } from './dto/course.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-courses')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/courses')
export class CoursesAdminController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Danh sách toàn bộ course' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiQuery({ name: 'skillId', required: false, type: String })
  @ApiQuery({ name: 'difficultyId', required: false, type: String })
  @ApiPaginatedResponse(CourseDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('levelId') levelId?: string,
    @Query('skillId') skillId?: string,
    @Query('difficultyId') difficultyId?: string,
  ) {
    return this.coursesService.findAll({
      page,
      limit,
      search,
      levelId,
      skillId,
      difficultyId,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Chi tiết course' })
  @ApiSuccessResponse(CourseDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.coursesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo course' })
  @ApiSuccessResponse(CourseDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateCourseDto, @CurrentUser() user: AppUser) {
    return this.coursesService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật course' })
  @ApiSuccessResponse(CourseDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCourseDto) {
    return this.coursesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete course' })
  @ApiSuccessResponse(CourseDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.coursesService.remove(id);
  }
}
