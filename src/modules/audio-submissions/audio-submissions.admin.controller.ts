import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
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
import { AudioSubmissionsService } from './audio-submissions.service';
import { AudioSubmissionDto } from './dto/audio-submission.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-audio-submissions')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/audio-submissions')
export class AudioSubmissionsAdminController {
  constructor(
    private readonly audioSubmissionsService: AudioSubmissionsService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy danh sách audio submission' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'speakingPromptId', required: false, type: String })
  @ApiQuery({ name: 'questionId', required: false, type: String })
  @ApiPaginatedResponse(AudioSubmissionDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('speakingPromptId') speakingPromptId?: string,
    @Query('questionId') questionId?: string,
  ) {
    return this.audioSubmissionsService.findAll(
      page,
      limit,
      userId,
      speakingPromptId,
      questionId,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: '[ADMIN] Xem chi tiết submission + grading sessions',
  })
  @ApiSuccessResponse(AudioSubmissionDto)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AppUser,
  ) {
    return this.audioSubmissionsService.findById(id, user.id, true);
  }
}
