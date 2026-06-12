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
import { LevelsService } from './levels.service';
import { CreateLevelDto } from './dto/create-level.dto';
import { UpdateLevelDto } from './dto/update-level.dto';
import { LevelDto } from './dto/level.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-levels')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/levels')
export class LevelsAdminController {
  constructor(private readonly levelsService: LevelsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ level ' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiPaginatedResponse(LevelDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.levelsService.findAll(page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy level theo ID' })
  @ApiSuccessResponse(LevelDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.levelsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo level mới' })
  @ApiSuccessResponse(LevelDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateLevelDto, @CurrentUser() user: AppUser) {
    return this.levelsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật level' })
  @ApiSuccessResponse(LevelDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateLevelDto) {
    return this.levelsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete level' })
  @ApiSuccessResponse(LevelDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.levelsService.remove(id);
  }
}
