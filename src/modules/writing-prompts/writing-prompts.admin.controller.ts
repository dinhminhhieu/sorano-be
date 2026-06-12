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
import { WritingPromptsService } from './writing-prompts.service';
import { CreateWritingPromptDto } from './dto/create-writing-prompt.dto';
import { UpdateWritingPromptDto } from './dto/update-writing-prompt.dto';
import { WritingPromptDto } from './dto/writing-prompt.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-writing-prompts')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/writing-prompts')
export class WritingPromptsAdminController {
  constructor(private readonly writingPromptsService: WritingPromptsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ writing prompt' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'difficulty', required: false, type: Number })
  @ApiPaginatedResponse(WritingPromptDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('difficulty', new DefaultValuePipe(0), ParseIntPipe)
    difficulty?: number,
  ) {
    return this.writingPromptsService.findAll(
      page,
      limit,
      search,
      type,
      difficulty && difficulty > 0 ? difficulty : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy writing prompt theo ID' })
  @ApiSuccessResponse(WritingPromptDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.writingPromptsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo writing prompt mới' })
  @ApiSuccessResponse(WritingPromptDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateWritingPromptDto, @CurrentUser() user: AppUser) {
    return this.writingPromptsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật writing prompt' })
  @ApiSuccessResponse(WritingPromptDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWritingPromptDto,
  ) {
    return this.writingPromptsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete writing prompt' })
  @ApiSuccessResponse(WritingPromptDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.writingPromptsService.remove(id);
  }
}
