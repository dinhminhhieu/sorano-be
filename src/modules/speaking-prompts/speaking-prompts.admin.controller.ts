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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { SpeakingPromptsService } from './speaking-prompts.service';
import { CreateSpeakingPromptDto } from './dto/create-speaking-prompt.dto';
import { UpdateSpeakingPromptDto } from './dto/update-speaking-prompt.dto';
import { SpeakingPromptDto } from './dto/speaking-prompt.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-speaking-prompts')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/speaking-prompts')
export class SpeakingPromptsAdminController {
  constructor(
    private readonly speakingPromptsService: SpeakingPromptsService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ speaking prompt' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'difficultyId', required: false, type: String })
  @ApiPaginatedResponse(SpeakingPromptDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('difficultyId') difficultyId?: string,
  ) {
    return this.speakingPromptsService.findAll(
      page,
      limit,
      search,
      difficultyId || undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy speaking prompt theo ID' })
  @ApiSuccessResponse(SpeakingPromptDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.speakingPromptsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo speaking prompt mới' })
  @ApiSuccessResponse(SpeakingPromptDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateSpeakingPromptDto, @CurrentUser() user: AppUser) {
    return this.speakingPromptsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật speaking prompt' })
  @ApiSuccessResponse(SpeakingPromptDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSpeakingPromptDto,
  ) {
    return this.speakingPromptsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete speaking prompt' })
  @ApiSuccessResponse(SpeakingPromptDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.speakingPromptsService.remove(id);
  }
}
