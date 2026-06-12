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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AudioSubmissionsService } from './audio-submissions.service';
import { CreateAudioSubmissionDto } from './dto/create-audio-submission.dto';
import { AudioSubmissionDto } from './dto/audio-submission.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import { Role } from 'src/common/constants/roles.constant';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('audio-submissions')
@ApiBearerAuth()
@Controller('audio-submissions')
export class AudioSubmissionsController {
  constructor(
    private readonly audioSubmissionsService: AudioSubmissionsService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'User nộp bài speaking (standalone hoặc trong test)',
  })
  @ApiSuccessResponse(AudioSubmissionDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateAudioSubmissionDto, @CurrentUser() user: AppUser) {
    return this.audioSubmissionsService.create(user.id, dto);
  }

  @Get('me')
  @ApiOperation({ summary: 'User xem submission của chính mình' })
  @ApiPaginatedResponse(AudioSubmissionDto)
  findMine(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.audioSubmissionsService.findByUser(user.id, page, limit);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Xem chi tiết submission (user xem của mình, admin xem mọi)',
  })
  @ApiSuccessResponse(AudioSubmissionDto)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AppUser,
  ) {
    return this.audioSubmissionsService.findById(
      id,
      user.id,
      user.role === Role.ADMIN,
    );
  }
}
