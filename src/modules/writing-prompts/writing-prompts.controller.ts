import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { WritingPromptsService } from './writing-prompts.service';
import { WritingPromptDto } from './dto/writing-prompt.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('writing-prompts')
@ApiBearerAuth()
@Controller('writing-prompts')
export class WritingPromptsController {
  constructor(private readonly writingPromptsService: WritingPromptsService) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách writing prompt đang active (filter optional)',
  })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'difficultyId', required: false, type: String })
  @ApiSuccessResponse(WritingPromptDto, { isArray: true })
  findAll(
    @Query('type') type?: string,
    @Query('difficultyId') difficultyId?: string,
  ) {
    return this.writingPromptsService.findPublished(
      type,
      difficultyId || undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết writing prompt theo ID' })
  @ApiSuccessResponse(WritingPromptDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.writingPromptsService.findById(id);
  }
}
