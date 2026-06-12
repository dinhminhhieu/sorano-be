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
import { DevicePlatform } from '@prisma/client';
import { AppVersionsService } from './app-versions.service';
import { CreateAppVersionDto } from './dto/create-app-version.dto';
import { UpdateAppVersionDto } from './dto/update-app-version.dto';
import { AppVersionDto } from './dto/app-version.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';

@ApiTags('admin-app-versions')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/app-versions')
export class AppVersionsAdminController {
  constructor(private readonly appVersionsService: AppVersionsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Danh sách app version (filter optional)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'platform', required: false, enum: DevicePlatform })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiPaginatedResponse(AppVersionDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('platform') platform?: DevicePlatform,
    @Query('isActive', new ParseBoolPipe({ optional: true }))
    isActive?: boolean,
  ) {
    return this.appVersionsService.findAll(page, limit, platform, isActive);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy app version theo ID' })
  @ApiSuccessResponse(AppVersionDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.appVersionsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo bản phát hành mới' })
  @ApiSuccessResponse(AppVersionDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateAppVersionDto) {
    return this.appVersionsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: '[ADMIN] Cập nhật bản phát hành (không đổi platform/version)',
  })
  @ApiSuccessResponse(AppVersionDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppVersionDto,
  ) {
    return this.appVersionsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Xoá bản phát hành (hard delete)' })
  @ApiSuccessResponse(AppVersionDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.appVersionsService.remove(id);
  }
}
