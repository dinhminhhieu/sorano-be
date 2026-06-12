import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AttemptStatus } from '@prisma/client';
import { ExerciseAttemptsService } from './exercise-attempts.service';
import { StartExerciseAttemptDto } from './dto/start-exercise-attempt.dto';
import { SubmitExerciseAttemptDto } from './dto/submit-exercise-attempt.dto';
import { ExerciseAttemptDto } from './dto/exercise-attempt.dto';
import { ExercisePlayDto } from './dto/exercise-play.dto';
import { ExerciseAttemptResultDto } from './dto/exercise-attempt-result.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('exercise-attempts')
@ApiBearerAuth()
@Controller('exercise-attempts')
export class ExerciseAttemptsController {
  constructor(
    private readonly exerciseAttemptsService: ExerciseAttemptsService,
  ) {}

  @Post('start')
  @ApiOperation({
    summary: 'Bắt đầu làm exercise (trả về câu hỏi đã khử đáp án)',
  })
  @ApiSuccessResponse(ExercisePlayDto, { status: HttpStatus.CREATED })
  start(@Body() dto: StartExerciseAttemptDto, @CurrentUser() user: AppUser) {
    return this.exerciseAttemptsService.start(user.id, dto.exerciseId);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Nộp bài & chấm tự động câu khách quan' })
  @ApiSuccessResponse(ExerciseAttemptResultDto)
  submit(
    @CurrentUser() user: AppUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SubmitExerciseAttemptDto,
  ) {
    return this.exerciseAttemptsService.submit(user.id, id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách lượt làm bài của user' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'exerciseId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: AttemptStatus })
  @ApiPaginatedResponse(ExerciseAttemptDto)
  findMy(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('exerciseId') exerciseId?: string,
    @Query('status') status?: AttemptStatus,
  ) {
    return this.exerciseAttemptsService.findMy(user.id, {
      page,
      limit,
      exerciseId,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết 1 lượt làm bài (mở khoá đáp án đúng)' })
  @ApiSuccessResponse(ExerciseAttemptResultDto)
  findOne(
    @CurrentUser() user: AppUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.exerciseAttemptsService.findById(user.id, id);
  }
}
