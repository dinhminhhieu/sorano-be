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
import { DifficultiesService } from './difficulties.service';
import { CreateDifficultyDto } from './dto/create-difficulty.dto';
import { UpdateDifficultyDto } from './dto/update-difficulty.dto';
import { DifficultyDto } from './dto/difficulty.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-difficulties')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/difficulties')
export class DifficultiesAdminController {
  constructor(private readonly difficultiesService: DifficultiesService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ độ khó' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiPaginatedResponse(DifficultyDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('status', new ParseBoolPipe({ optional: true })) status?: boolean,
  ) {
    return this.difficultiesService.findAll(page, limit, search, status);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy độ khó theo ID' })
  @ApiSuccessResponse(DifficultyDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.difficultiesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo độ khó mới' })
  @ApiSuccessResponse(DifficultyDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateDifficultyDto, @CurrentUser() user: AppUser) {
    return this.difficultiesService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật độ khó' })
  @ApiSuccessResponse(DifficultyDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDifficultyDto,
  ) {
    return this.difficultiesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete độ khó' })
  @ApiSuccessResponse(DifficultyDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.difficultiesService.remove(id);
  }
}
