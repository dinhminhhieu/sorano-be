import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NewsService } from './news.service';
import { NewsDto } from './dto/news.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('news')
@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Danh sách tin tức đang hiển thị (mới nhất trước)',
  })
  @ApiQuery({
    name: 'category',
    required: false,
    type: String,
    description: 'Lọc theo danh mục',
  })
  @ApiSuccessResponse(NewsDto, { isArray: true })
  findActive(@Query('category') category?: string) {
    return this.newsService.findActive(category);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Chi tiết 1 tin tức (tăng lượt xem)' })
  @ApiSuccessResponse(NewsDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.newsService.findActiveById(id);
  }
}
