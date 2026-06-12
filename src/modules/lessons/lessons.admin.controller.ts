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
import { LessonType, SkillType } from '@prisma/client';
import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonDto } from './dto/lesson.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-lessons')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/lessons')
export class LessonsAdminController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Danh sách lesson ' })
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
    return this.lessonsService.findAll({ unitId, type, skill, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Chi tiết lesson' })
  @ApiSuccessResponse(LessonDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonsService.findById(id);
  }

  @Post()
  @ApiOperation({
    summary:
      '[ADMIN] Tạo lesson (auto increment Course.totalLessons + durationMinutes)',
  })
  @ApiSuccessResponse(LessonDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateLessonDto, @CurrentUser() user: AppUser) {
    return this.lessonsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật lesson' })
  @ApiSuccessResponse(LessonDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateLessonDto) {
    return this.lessonsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: '[ADMIN] Soft-delete lesson (auto decrement Course.totalLessons)',
  })
  @ApiSuccessResponse(LessonDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonsService.remove(id);
  }
}
