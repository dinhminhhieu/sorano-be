import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseBoolPipe,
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
import { VocabulariesService } from './vocabularies.service';
import { CreateVocabularyDto } from './dto/create-vocabulary.dto';
import { UpdateVocabularyDto } from './dto/update-vocabulary.dto';
import { VocabularyDto } from './dto/vocabulary.dto';
import {
  ImportResultDto,
  ImportVocabulariesDto,
} from './dto/import-vocabularies.dto';
import {
  ImportFromWordsDto,
  ImportFromWordsResultDto,
} from './dto/import-from-words.dto';
import {
  TranslateBatchDto,
  TranslateBatchResultDto,
} from './dto/translate-batch.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-vocabularies')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/vocabularies')
export class VocabulariesAdminController {
  constructor(private readonly vocabsService: VocabulariesService) {}

  @Get()
  @ApiOperation({
    summary: '[ADMIN] Danh sách toàn bộ vocabulary chưa xoá mềm',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'topicId', required: false, type: String })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiPaginatedResponse(VocabularyDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('topicId') topicId?: string,
    @Query('levelId') levelId?: string,
    @Query('search') search?: string,
    @Query('status', new ParseBoolPipe({ optional: true })) status?: boolean,
  ) {
    return this.vocabsService.findAll({
      page,
      limit,
      topicId,
      levelId,
      search,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({
    summary: '[ADMIN] Chi tiết vocabulary kèm meanings + definitions',
  })
  @ApiSuccessResponse(VocabularyDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.vocabsService.findById(id);
  }

  @Post()
  @ApiOperation({
    summary:
      '[ADMIN] Tạo vocabulary mới, kèm meanings + definitions trong cùng request.',
  })
  @ApiSuccessResponse(VocabularyDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateVocabularyDto, @CurrentUser() user: AppUser) {
    return this.vocabsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: '[ADMIN] Cập nhật field cấp Vocabulary (KHÔNG sửa meanings ở đây)',
  })
  @ApiSuccessResponse(VocabularyDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVocabularyDto,
  ) {
    return this.vocabsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete vocabulary' })
  @ApiSuccessResponse(VocabularyDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.vocabsService.remove(id);
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: ImportVocabulariesDto })
  @ApiOperation({
    summary:
      '[ADMIN] Import từ vựng từ file Excel (.xlsx). Mỗi row = 1 vocab + 1 meaning + 1 definition.',
    description:
      'Cột bắt buộc: word, topicSlug, partOfSpeech, definition. ' +
      'Cột tuỳ chọn: translation, phonetic, cefrLevel (A1..C2), ' +
      'definitionTranslation, example, exampleTranslation, synonyms (phân cách `;` hoặc `,`), antonyms, imageUrl, audioUrlUs, audioUrlUk, audioUrlAu.',
  })
  @ApiSuccessResponse(ImportResultDto, { status: HttpStatus.CREATED })
  importExcel(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType: /\.(xlsx|xls)$|spreadsheetml|ms-excel/i,
        })
        .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 }) // 10MB
        .build({ fileIsRequired: true }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: AppUser,
  ) {
    return this.vocabsService.importExcel(file, user.id);
  }

  @Post('import-from-words')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: ImportFromWordsDto })
  @ApiOperation({
    summary:
      '[ADMIN] Import từ vựng nhẹ — chỉ cần word + topicSlug. BE tự fetch dictionary cho phonetic/audio/meanings/definitions.',
    description:
      'Cột bắt buộc: word, topicSlug. Tuỳ chọn: cefrLevel (A1..C2), translation. ' +
      'Service fetch api.dictionaryapi.dev cho mỗi từ. Definition/example translation để null — dùng /translate-batch sau. ' +
      'Limit 100 từ/file. Cap 3 meanings và 3 definitions/meaning.',
  })
  @ApiSuccessResponse(ImportFromWordsResultDto, { status: HttpStatus.CREATED })
  importFromWords(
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
    return this.vocabsService.importFromWords(file, user.id);
  }

  @Post('translate-batch')
  @ApiOperation({
    summary:
      '[ADMIN] Dịch sang tiếng Việt + sinh example bằng Gemini AI cho danh sách Vocabulary IDs.',
    description:
      'Body: { vocabularyIds: string[] }. Service load nested meanings + definitions, batch gọi Gemini, ' +
      'update definitionTranslation/example/exampleTranslation. Overwrite mọi giá trị cũ. Max 100 vocabs/lần.',
  })
  @ApiSuccessResponse(TranslateBatchResultDto)
  translateBatch(@Body() dto: TranslateBatchDto) {
    return this.vocabsService.translateBatch(dto.vocabularyIds);
  }
}
