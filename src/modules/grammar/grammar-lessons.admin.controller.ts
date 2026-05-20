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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GrammarLessonsService } from './grammar-lessons.service';
import { CreateGrammarLessonDto } from './dto/create-grammar-lesson.dto';
import { UpdateGrammarLessonDto } from './dto/update-grammar-lesson.dto';
import { GrammarLessonDto } from './dto/grammar-lesson.dto';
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
  constructor(
    private readonly grammarLessonsService: GrammarLessonsService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ grammar lesson' })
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
}
