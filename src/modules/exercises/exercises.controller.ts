import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ExercisesService } from './exercises.service';
import { ExerciseDto } from './dto/exercise.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('exercises')
@ApiBearerAuth()
@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  @ApiOperation({
    summary:
      'Danh sách exercise đang active gắn với 1 nguồn content (lesson/grammar/reading/listening)',
  })
  @ApiQuery({ name: 'lessonId', required: false, type: String })
  @ApiQuery({ name: 'grammarLessonId', required: false, type: String })
  @ApiQuery({ name: 'readingPassageId', required: false, type: String })
  @ApiQuery({ name: 'listeningTrackId', required: false, type: String })
  @ApiQuery({ name: 'skillId', required: false, type: String })
  @ApiSuccessResponse(ExerciseDto, { isArray: true })
  findAll(
    @Query('lessonId') lessonId?: string,
    @Query('grammarLessonId') grammarLessonId?: string,
    @Query('readingPassageId') readingPassageId?: string,
    @Query('listeningTrackId') listeningTrackId?: string,
    @Query('skillId') skillId?: string,
  ) {
    return this.exercisesService.findForClient({
      lessonId,
      grammarLessonId,
      readingPassageId,
      listeningTrackId,
      skillId,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết exercise (kèm số câu hỏi)' })
  @ApiSuccessResponse(ExerciseDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.exercisesService.findByIdForClient(id);
  }
}
