import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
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
import { ProgressStatus } from '@prisma/client';
import { LessonProgressService } from './lesson-progress.service';
import { UpdateLessonProgressDto } from './dto/update-lesson-progress.dto';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { LessonProgressDto } from './dto/lesson-progress.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('lesson-progress')
@ApiBearerAuth()
@Controller('lesson-progress')
export class LessonProgressController {
  constructor(private readonly lessonProgressService: LessonProgressService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách tiến độ lesson của user' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'courseId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ProgressStatus })
  @ApiPaginatedResponse(LessonProgressDto)
  findMy(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('courseId') courseId?: string,
    @Query('status') status?: ProgressStatus,
  ) {
    return this.lessonProgressService.findMy(user.id, {
      page,
      limit,
      courseId,
      status,
    });
  }

  @Get(':lessonId')
  @ApiOperation({ summary: 'Tiến độ của user cho 1 lesson' })
  @ApiSuccessResponse(LessonProgressDto)
  findMyByLesson(
    @CurrentUser() user: AppUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    return this.lessonProgressService.findMyByLesson(user.id, lessonId);
  }

  @Post(':lessonId/start')
  @ApiOperation({ summary: 'Bắt đầu học một lesson' })
  @ApiSuccessResponse(LessonProgressDto)
  start(
    @CurrentUser() user: AppUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    return this.lessonProgressService.start(user.id, lessonId);
  }

  @Patch(':lessonId')
  @ApiOperation({
    summary: 'Cập nhật tiến độ học (timeSpent cộng dồn, lastPosition video)',
  })
  @ApiSuccessResponse(LessonProgressDto)
  update(
    @CurrentUser() user: AppUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() dto: UpdateLessonProgressDto,
  ) {
    return this.lessonProgressService.update(user.id, lessonId, dto);
  }

  @Post(':lessonId/complete')
  @ApiOperation({
    summary: 'Hoàn thành lesson (tự tính lại % tiến độ course nếu đã đăng ký)',
  })
  @ApiSuccessResponse(LessonProgressDto)
  complete(
    @CurrentUser() user: AppUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() dto: CompleteLessonDto,
  ) {
    return this.lessonProgressService.complete(user.id, lessonId, dto);
  }
}
