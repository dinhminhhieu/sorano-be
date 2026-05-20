import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { VocabulariesService } from './vocabularies.service';
import { VocabularyDto } from './dto/vocabulary.dto';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';

@ApiTags('vocabularies')
@ApiBearerAuth()
@Controller('vocabularies')
export class VocabulariesController {
  constructor(private readonly vocabsService: VocabulariesService) {}

  @Get()
  @ApiOperation({
    summary:
      'Danh sách từ vựng active. Lọc theo topic/cefrLevel/search (word + translation).',
  })
  @ApiPaginatedResponse(VocabularyDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('topicId') topicId?: string,
    @Query('cefrLevel') cefrLevel?: string,
    @Query('search') search?: string,
  ) {
    return this.vocabsService.findPublished({
      page,
      limit,
      topicId,
      cefrLevel,
      search,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết từ vựng kèm meanings + definitions' })
  @ApiSuccessResponse(VocabularyDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.vocabsService.findById(id);
  }
}
