import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import 'multer'; // load type augmentation cho Express.Multer.File
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { QuestionType } from '@prisma/client';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionDto } from './dto/question.dto';
import {
  ImportQuestionsDto,
  ImportQuestionResultDto,
} from './dto/import-questions.dto';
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
  @ApiQuery({ name: 'difficultyId', required: false, type: String })
  @ApiPaginatedResponse(QuestionDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('type') type?: QuestionType,
    @Query('exerciseId') exerciseId?: string,
    @Query('testSectionId') testSectionId?: string,
    @Query('difficultyId') difficultyId?: string,
  ) {
    return this.questionsService.findAll(
      page,
      limit,
      search,
      type,
      exerciseId,
      testSectionId,
      difficultyId || undefined,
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

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: ImportQuestionsDto })
  @ApiOperation({
    summary:
      '[ADMIN] Import question từ file Excel (.xlsx). Mỗi row = 1 question.',
    description:
      'Parent (1 trong 2): exerciseId hoặc testSectionId. ' +
      'Cột bắt buộc: type, content. ' +
      'Cột tuỳ chọn: translation, explanation, imageUrl, audioUrl, videoUrl, ' +
      'hint, points, difficultyId, order, correctAnswer. ' +
      'Options: option1..option6 + correctOptions (số cột option đúng, 1-based, ' +
      'phân tách bằng dấu phẩy — vd "2" hoặc "1,3").',
  })
  @ApiSuccessResponse(ImportQuestionResultDto, {
    status: HttpStatus.CREATED,
  })
  importExcel(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType: /\.(xlsx|xls)$|spreadsheetml|ms-excel/i,
        })
        .addMaxSizeValidator({ maxSize: 5 * 1024 * 1024 }) // 5MB
        .build({ fileIsRequired: true }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: AppUser,
  ) {
    return this.questionsService.importExcel(file, user.id);
  }
}
