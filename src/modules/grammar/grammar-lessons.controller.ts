import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GrammarLessonsService } from './grammar-lessons.service';
import { GrammarLessonDto } from './dto/grammar-lesson.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('grammar-lessons')
@ApiBearerAuth()
@Controller('grammar-lessons')
export class GrammarLessonsController {
  constructor(
    private readonly grammarLessonsService: GrammarLessonsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách grammar lesson đang active (filter optional)',
  })
  @ApiSuccessResponse(GrammarLessonDto, { isArray: true })
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('levelId') levelId?: string,
  ) {
    return this.grammarLessonsService.findPublished(categoryId, levelId);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Chi tiết grammar lesson theo slug' })
  @ApiSuccessResponse(GrammarLessonDto)
  findBySlug(@Param('slug') slug: string) {
    return this.grammarLessonsService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết grammar lesson theo ID' })
  @ApiSuccessResponse(GrammarLessonDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.grammarLessonsService.findById(id);
  }
}
