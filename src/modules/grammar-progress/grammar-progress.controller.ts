import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ProgressStatus } from '@prisma/client';
import { GrammarProgressService } from './grammar-progress.service';
import { CompleteGrammarProgressDto } from './dto/complete-grammar-progress.dto';
import { GrammarProgressDto } from './dto/grammar-progress.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('grammar-progress')
@ApiBearerAuth()
@Controller('grammar-progress')
export class GrammarProgressController {
  constructor(
    private readonly grammarProgressService: GrammarProgressService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách tiến độ ngữ pháp của user' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ProgressStatus })
  @ApiPaginatedResponse(GrammarProgressDto)
  findMy(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: ProgressStatus,
  ) {
    return this.grammarProgressService.findMy(user.id, { page, limit, status });
  }

  @Get(':lessonId')
  @ApiOperation({ summary: 'Tiến độ của user cho 1 bài ngữ pháp' })
  @ApiSuccessResponse(GrammarProgressDto)
  findMyByLesson(
    @CurrentUser() user: AppUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    return this.grammarProgressService.findMyByLesson(user.id, lessonId);
  }

  @Post(':lessonId/start')
  @ApiOperation({ summary: 'Bắt đầu học một bài ngữ pháp' })
  @ApiSuccessResponse(GrammarProgressDto)
  start(
    @CurrentUser() user: AppUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    return this.grammarProgressService.start(user.id, lessonId);
  }

  @Post(':lessonId/complete')
  @ApiOperation({ summary: 'Hoàn thành một bài ngữ pháp' })
  @ApiSuccessResponse(GrammarProgressDto)
  complete(
    @CurrentUser() user: AppUser,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() dto: CompleteGrammarProgressDto,
  ) {
    return this.grammarProgressService.complete(user.id, lessonId, dto);
  }
}
