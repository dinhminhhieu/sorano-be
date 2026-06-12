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
import { TestAttemptsService } from './test-attempts.service';
import { StartTestAttemptDto } from './dto/start-test-attempt.dto';
import { SubmitTestAttemptDto } from './dto/submit-test-attempt.dto';
import { TestAttemptDto } from './dto/test-attempt.dto';
import { TestPlayDto } from './dto/test-play.dto';
import { TestAttemptResultDto } from './dto/test-attempt-result.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('test-attempts')
@ApiBearerAuth()
@Controller('test-attempts')
export class TestAttemptsController {
  constructor(private readonly testAttemptsService: TestAttemptsService) {}

  @Post('start')
  @ApiOperation({
    summary: 'Bắt đầu thi (trả về các section + câu hỏi đã khử đáp án)',
  })
  @ApiSuccessResponse(TestPlayDto, { status: HttpStatus.CREATED })
  start(@Body() dto: StartTestAttemptDto, @CurrentUser() user: AppUser) {
    return this.testAttemptsService.start(user.id, dto.testId);
  }

  @Post(':id/submit')
  @ApiOperation({
    summary:
      'Nộp bài thi. Section trắc nghiệm chấm & quy đổi ngay; tự luận chờ chấm rubric',
  })
  @ApiSuccessResponse(TestAttemptResultDto)
  submit(
    @CurrentUser() user: AppUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SubmitTestAttemptDto,
  ) {
    return this.testAttemptsService.submit(user.id, id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách lượt thi của user' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'testId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: AttemptStatus })
  @ApiPaginatedResponse(TestAttemptDto)
  findMy(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('testId') testId?: string,
    @Query('status') status?: AttemptStatus,
  ) {
    return this.testAttemptsService.findMy(user.id, {
      page,
      limit,
      testId,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Chi tiết lượt thi + kết quả section (tự finalize nếu đã chấm xong)',
  })
  @ApiSuccessResponse(TestAttemptResultDto)
  findOne(
    @CurrentUser() user: AppUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.testAttemptsService.findById(user.id, id);
  }
}
