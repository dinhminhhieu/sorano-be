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
import { WritingPromptsService } from './writing-prompts.service';
import { WritingPromptDto } from './dto/writing-prompt.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('writing-prompts')
@ApiBearerAuth()
@Controller('writing-prompts')
export class WritingPromptsController {
  constructor(
    private readonly writingPromptsService: WritingPromptsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách writing prompt đang active (filter optional)',
  })
  @ApiSuccessResponse(WritingPromptDto, { isArray: true })
  findAll(
    @Query('type') type?: string,
    @Query('difficulty', new DefaultValuePipe(0), ParseIntPipe)
    difficulty?: number,
  ) {
    return this.writingPromptsService.findPublished(
      type,
      difficulty && difficulty > 0 ? difficulty : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết writing prompt theo ID' })
  @ApiSuccessResponse(WritingPromptDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.writingPromptsService.findById(id);
  }
}
