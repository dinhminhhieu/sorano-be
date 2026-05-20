import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GrammarCategoriesService } from './grammar-categories.service';
import { GrammarCategoryDto } from './dto/grammar-category.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('grammar-categories')
@ApiBearerAuth()
@Controller('grammar-categories')
export class GrammarCategoriesController {
  constructor(
    private readonly grammarCategoriesService: GrammarCategoriesService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách grammar category đang active' })
  @ApiSuccessResponse(GrammarCategoryDto, { isArray: true })
  findAll() {
    return this.grammarCategoriesService.findPublished();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Chi tiết grammar category theo slug' })
  @ApiSuccessResponse(GrammarCategoryDto)
  findBySlug(@Param('slug') slug: string) {
    return this.grammarCategoriesService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết grammar category theo ID' })
  @ApiSuccessResponse(GrammarCategoryDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.grammarCategoriesService.findById(id);
  }
}
