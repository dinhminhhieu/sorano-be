import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { FaqsService } from './faqs.service';
import { FaqDto } from './dto/faq.dto';
import { FaqCounterDto } from './dto/faq-counter.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('faqs')
@Controller('faqs')
export class FaqsController {
  constructor(private readonly faqsService: FaqsService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Danh sách FAQ đang active (sắp theo category + order)',
  })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiSuccessResponse(FaqDto, { isArray: true })
  findActive(
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.faqsService.findActive(category, search);
  }

  @Post(':id/view')
  @Public()
  @ApiOperation({ summary: 'Ghi nhận 1 lượt xem FAQ' })
  @ApiSuccessResponse(FaqCounterDto)
  trackView(@Param('id', ParseUUIDPipe) id: string) {
    return this.faqsService.incrementView(id);
  }
}
