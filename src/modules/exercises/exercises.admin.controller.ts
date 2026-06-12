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
import { SkillType } from '@prisma/client';
import { ExercisesService } from './exercises.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ExerciseDto } from './dto/exercise.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-exercises')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/exercises')
export class ExercisesAdminController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ exercise (filter optional)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'skill', required: false, enum: SkillType })
  @ApiQuery({ name: 'lessonId', required: false, type: String })
  @ApiQuery({ name: 'grammarLessonId', required: false, type: String })
  @ApiQuery({ name: 'readingPassageId', required: false, type: String })
  @ApiQuery({ name: 'listeningTrackId', required: false, type: String })
  @ApiPaginatedResponse(ExerciseDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('skill') skill?: SkillType,
    @Query('lessonId') lessonId?: string,
    @Query('grammarLessonId') grammarLessonId?: string,
    @Query('readingPassageId') readingPassageId?: string,
    @Query('listeningTrackId') listeningTrackId?: string,
  ) {
    return this.exercisesService.findAll(
      page,
      limit,
      search,
      skill,
      lessonId,
      grammarLessonId,
      readingPassageId,
      listeningTrackId,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: '[ADMIN] Lấy exercise theo ID (kèm questionsCount)',
  })
  @ApiSuccessResponse(ExerciseDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.exercisesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo exercise mới' })
  @ApiSuccessResponse(ExerciseDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateExerciseDto, @CurrentUser() user: AppUser) {
    return this.exercisesService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật exercise' })
  @ApiSuccessResponse(ExerciseDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExerciseDto,
  ) {
    return this.exercisesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete exercise' })
  @ApiSuccessResponse(ExerciseDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.exercisesService.remove(id);
  }
}
