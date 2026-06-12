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
import { QuestionType } from '@prisma/client';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionDto } from './dto/question.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-questions')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/questions')
export class QuestionsAdminController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get()
  @ApiOperation({
    summary: '[ADMIN] Lấy toàn bộ question (filter optional, kèm options)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, enum: QuestionType })
  @ApiQuery({ name: 'exerciseId', required: false, type: String })
  @ApiQuery({ name: 'testSectionId', required: false, type: String })
  @ApiQuery({ name: 'difficulty', required: false, type: Number })
  @ApiPaginatedResponse(QuestionDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('type') type?: QuestionType,
    @Query('exerciseId') exerciseId?: string,
    @Query('testSectionId') testSectionId?: string,
    @Query('difficulty', new DefaultValuePipe(0), ParseIntPipe)
    difficulty?: number,
  ) {
    return this.questionsService.findAll(
      page,
      limit,
      search,
      type,
      exerciseId,
      testSectionId,
      difficulty && difficulty > 0 ? difficulty : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy question theo ID (kèm options)' })
  @ApiSuccessResponse(QuestionDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.questionsService.findById(id);
  }

  @Post()
  @ApiOperation({
    summary:
      '[ADMIN] Tạo question mới. Đính kèm options[] cho MCQ/MS/TRUE_FALSE/IMAGE_CHOICE/ORDERING/WORD_ARRANGEMENT/LISTENING_CHOICE',
  })
  @ApiSuccessResponse(QuestionDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateQuestionDto, @CurrentUser() user: AppUser) {
    return this.questionsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      '[ADMIN] Cập nhật question. Nếu gửi options[] → REPLACE toàn bộ options cũ. Không gửi options[] → giữ nguyên',
  })
  @ApiSuccessResponse(QuestionDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQuestionDto,
  ) {
    return this.questionsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete question' })
  @ApiSuccessResponse(QuestionDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.questionsService.remove(id);
  }
}
