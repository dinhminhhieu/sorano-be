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
  @ApiSuccessResponse(SpeakingPromptDto, { isArray: true })
  findAll(
    @Query('difficulty', new DefaultValuePipe(0), ParseIntPipe)
    difficulty: number,
  ) {
    return this.speakingPromptsService.findPublished(
      difficulty > 0 ? difficulty : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết speaking prompt theo ID' })
  @ApiSuccessResponse(SpeakingPromptDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.speakingPromptsService.findById(id);
  }
}
