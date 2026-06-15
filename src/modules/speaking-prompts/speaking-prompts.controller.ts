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
import { SpeakingPromptsService } from './speaking-prompts.service';
import { SpeakingPromptDto } from './dto/speaking-prompt.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('speaking-prompts')
@ApiBearerAuth()
@Controller('speaking-prompts')
export class SpeakingPromptsController {
  constructor(
    private readonly speakingPromptsService: SpeakingPromptsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách speaking prompt đang active (filter optional)',
  })
  @ApiQuery({ name: 'difficultyId', required: false, type: String })
  @ApiSuccessResponse(SpeakingPromptDto, { isArray: true })
  findAll(@Query('difficultyId') difficultyId?: string) {
    return this.speakingPromptsService.findPublished(difficultyId || undefined);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết speaking prompt theo ID' })
  @ApiSuccessResponse(SpeakingPromptDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.speakingPromptsService.findById(id);
  }
}
