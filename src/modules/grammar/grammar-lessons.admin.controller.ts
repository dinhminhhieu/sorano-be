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
import { GrammarLessonsService } from './grammar-lessons.service';
import { CreateGrammarLessonDto } from './dto/create-grammar-lesson.dto';
import { UpdateGrammarLessonDto } from './dto/update-grammar-lesson.dto';
import { GrammarLessonDto } from './dto/grammar-lesson.dto';
import {
  ImportGrammarLessonsDto,
  ImportGrammarLessonResultDto,
} from './dto/import-grammar-lessons.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-grammar-lessons')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/grammar-lessons')
export class GrammarLessonsAdminController {
  constructor(private readonly grammarLessonsService: GrammarLessonsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ grammar lesson' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiPaginatedResponse(GrammarLessonDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('levelId') levelId?: string,
  ) {
    return this.grammarLessonsService.findAll(
      page,
      limit,
      search,
      categoryId,
      levelId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy grammar lesson theo ID' })
  @ApiSuccessResponse(GrammarLessonDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.grammarLessonsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo grammar lesson mới' })
  @ApiSuccessResponse(GrammarLessonDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateGrammarLessonDto, @CurrentUser() user: AppUser) {
    return this.grammarLessonsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật grammar lesson' })
  @ApiSuccessResponse(GrammarLessonDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateGrammarLessonDto,
  ) {
    return this.grammarLessonsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete grammar lesson' })
  @ApiSuccessResponse(GrammarLessonDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.grammarLessonsService.remove(id);
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: ImportGrammarLessonsDto })
  @ApiOperation({
    summary:
      '[ADMIN] Import grammar lesson từ file Excel (.xlsx). Mỗi row = 1 lesson.',
    description:
      'Cột bắt buộc: categorySlug, title, slug, content. ' +
      'Cột tuỳ chọn: summary, order, xpReward, cefrLevel (A1..C2). ' +
      'Dùng categorySlug thay UUID; trùng slug sẽ bị skip (không ghi đè).',
  })
  @ApiSuccessResponse(ImportGrammarLessonResultDto, {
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
    return this.grammarLessonsService.importExcel(file, user.id);
  }
}
