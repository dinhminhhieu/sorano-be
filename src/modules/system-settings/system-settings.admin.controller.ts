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
import { SystemSettingsService } from './system-settings.service';
import { CreateSystemSettingDto } from './dto/create-system-setting.dto';
import { UpdateSystemSettingDto } from './dto/update-system-setting.dto';
import { SystemSettingDto } from './dto/system-setting.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-system-settings')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/system-settings')
export class SystemSettingsAdminController {
  constructor(private readonly systemSettingsService: SystemSettingsService) {}

  @Get()
  @ApiOperation({
    summary: '[ADMIN] Danh sách system setting (filter category/search)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiPaginatedResponse(SystemSettingDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.systemSettingsService.findAll(page, limit, category, search);
  }

  @Get('key/:key')
  @ApiOperation({ summary: '[ADMIN] Lấy setting theo key' })
  @ApiSuccessResponse(SystemSettingDto)
  findByKey(@Param('key') key: string) {
    return this.systemSettingsService.findByKey(key);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy setting theo ID' })
  @ApiSuccessResponse(SystemSettingDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.systemSettingsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo setting mới' })
  @ApiSuccessResponse(SystemSettingDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateSystemSettingDto, @CurrentUser() user: AppUser) {
    return this.systemSettingsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật setting (key không đổi được)' })
  @ApiSuccessResponse(SystemSettingDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSystemSettingDto,
    @CurrentUser() user: AppUser,
  ) {
    return this.systemSettingsService.update(id, dto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Xoá setting (hard delete)' })
  @ApiSuccessResponse(SystemSettingDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.systemSettingsService.remove(id);
  }
}
