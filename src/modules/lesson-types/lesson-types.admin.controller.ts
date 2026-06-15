import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseBoolPipe,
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
import { LessonTypesService } from './lesson-types.service';
import { CreateLessonTypeDto } from './dto/create-lesson-type.dto';
import { UpdateLessonTypeDto } from './dto/update-lesson-type.dto';
import { LessonTypeDto } from './dto/lesson-type.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-lesson-types')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/lesson-types')
export class LessonTypesAdminController {
  constructor(private readonly lessonTypesService: LessonTypesService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ loại bài học' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiPaginatedResponse(LessonTypeDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('status', new ParseBoolPipe({ optional: true })) status?: boolean,
  ) {
    return this.lessonTypesService.findAll(page, limit, search, status);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy loại bài học theo ID' })
  @ApiSuccessResponse(LessonTypeDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonTypesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo loại bài học mới' })
  @ApiSuccessResponse(LessonTypeDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateLessonTypeDto, @CurrentUser() user: AppUser) {
    return this.lessonTypesService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật loại bài học' })
  @ApiSuccessResponse(LessonTypeDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLessonTypeDto,
  ) {
    return this.lessonTypesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete loại bài học' })
  @ApiSuccessResponse(LessonTypeDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonTypesService.remove(id);
  }
}
