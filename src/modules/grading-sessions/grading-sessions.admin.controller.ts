import {
  Body,
  Controller,
  DefaultValuePipe,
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
import { GradingSessionsService } from './grading-sessions.service';
import { CreateGradingSessionDto } from './dto/create-grading-session.dto';
import { GradingSessionDto } from './dto/grading-session.dto';
import { SetPrimaryDto } from './dto/set-primary.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-grading-sessions')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/grading-sessions')
export class GradingSessionsAdminController {
  constructor(
    private readonly gradingSessionsService: GradingSessionsService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy danh sách grading session' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'writingSubmissionId', required: false, type: String })
  @ApiQuery({ name: 'audioSubmissionId', required: false, type: String })
  @ApiQuery({ name: 'testAttemptId', required: false, type: String })
  @ApiPaginatedResponse(GradingSessionDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('writingSubmissionId') writingSubmissionId?: string,
    @Query('audioSubmissionId') audioSubmissionId?: string,
    @Query('testAttemptId') testAttemptId?: string,
  ) {
    return this.gradingSessionsService.findAll(
      page,
      limit,
      writingSubmissionId,
      audioSubmissionId,
      testAttemptId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Xem chi tiết grading session' })
  @ApiSuccessResponse(GradingSessionDto)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AppUser,
  ) {
    return this.gradingSessionsService.findById(id, user.id, true);
  }

  @Post()
  @ApiOperation({
    summary:
      '[ADMIN] Tạo grading session (chấm bài). Tự tính overallScore từ criterionScores.',
  })
  @ApiSuccessResponse(GradingSessionDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateGradingSessionDto, @CurrentUser() user: AppUser) {
    return this.gradingSessionsService.create(dto, user.id);
  }

  @Patch(':id/primary')
  @ApiOperation({
    summary:
      '[ADMIN] Set/unset isPrimary. Khi set true, tự unset các session khác cùng submission.',
  })
  @ApiSuccessResponse(GradingSessionDto)
  setPrimary(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetPrimaryDto,
  ) {
    return this.gradingSessionsService.setPrimary(id, dto.isPrimary);
  }
}
