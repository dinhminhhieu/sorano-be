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
import { WritingSubmissionsService } from './writing-submissions.service';
import { WritingSubmissionDto } from './dto/writing-submission.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-writing-submissions')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/writing-submissions')
export class WritingSubmissionsAdminController {
  constructor(
    private readonly writingSubmissionsService: WritingSubmissionsService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy danh sách writing submission' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'promptId', required: false, type: String })
  @ApiQuery({ name: 'questionId', required: false, type: String })
  @ApiPaginatedResponse(WritingSubmissionDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('promptId') promptId?: string,
    @Query('questionId') questionId?: string,
  ) {
    return this.writingSubmissionsService.findAll(
      page,
      limit,
      userId,
      promptId,
      questionId,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: '[ADMIN] Xem chi tiết submission + grading sessions',
  })
  @ApiSuccessResponse(WritingSubmissionDto)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AppUser,
  ) {
    return this.writingSubmissionsService.findById(id, user.id, true);
  }
}
