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
import { ReadingPassagesService } from './reading-passages.service';
import { CreateReadingPassageDto } from './dto/create-reading-passage.dto';
import { UpdateReadingPassageDto } from './dto/update-reading-passage.dto';
import { ReadingPassageDto } from './dto/reading-passage.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-reading-passages')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/reading-passages')
export class ReadingPassagesAdminController {
  constructor(
    private readonly readingPassagesService: ReadingPassagesService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ reading passage' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiQuery({ name: 'topicId', required: false, type: String })
  @ApiPaginatedResponse(ReadingPassageDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('levelId') levelId?: string,
    @Query('topicId') topicId?: string,
  ) {
    return this.readingPassagesService.findAll(
      page,
      limit,
      search,
      levelId,
      topicId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy reading passage theo ID' })
  @ApiSuccessResponse(ReadingPassageDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.readingPassagesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo reading passage mới' })
  @ApiSuccessResponse(ReadingPassageDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateReadingPassageDto, @CurrentUser() user: AppUser) {
    return this.readingPassagesService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật reading passage' })
  @ApiSuccessResponse(ReadingPassageDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateReadingPassageDto,
  ) {
    return this.readingPassagesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete reading passage' })
  @ApiSuccessResponse(ReadingPassageDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.readingPassagesService.remove(id);
  }
}
