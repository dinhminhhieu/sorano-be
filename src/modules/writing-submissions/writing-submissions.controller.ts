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
import { WritingSubmissionsService } from './writing-submissions.service';
import { CreateWritingSubmissionDto } from './dto/create-writing-submission.dto';
import { WritingSubmissionDto } from './dto/writing-submission.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('writing-submissions')
@ApiBearerAuth()
@Controller('writing-submissions')
export class WritingSubmissionsController {
  constructor(
    private readonly writingSubmissionsService: WritingSubmissionsService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'User nộp bài writing (standalone hoặc trong test)',
  })
  @ApiSuccessResponse(WritingSubmissionDto, { status: HttpStatus.CREATED })
  create(
    @Body() dto: CreateWritingSubmissionDto,
    @CurrentUser() user: AppUser,
  ) {
    return this.writingSubmissionsService.create(user.id, dto);
  }

  @Get('me')
  @ApiOperation({ summary: 'User xem submission của chính mình' })
  @ApiPaginatedResponse(WritingSubmissionDto)
  findMine(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.writingSubmissionsService.findByUser(user.id, page, limit);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Chi tiết submission (user xem của mình, admin xem mọi)',
  })
  @ApiSuccessResponse(WritingSubmissionDto)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AppUser,
  ) {
    return this.writingSubmissionsService.findById(
      id,
      user.id,
      user.role === Role.ADMIN,
    );
  }
}
