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
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { AnnouncementDto } from './dto/announcement.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-announcements')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/announcements')
export class AnnouncementsAdminController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Danh sách announcement (filter optional)' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Trang cần lấy',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Số lượng phần tử trên trang',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Tìm kiếm theo tiêu đề/nội dung',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['info', 'warning', 'success', 'danger'],
    description: 'Loại thông báo',
  })
  @ApiQuery({
    name: 'audience',
    required: false,
    enum: ['all', 'premium', 'free'],
    description: 'Đối tượng nhận thông báo',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Trạng thái hoạt động',
  })
  @ApiPaginatedResponse(AnnouncementDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('audience') audience?: string,
    @Query('isActive', new ParseBoolPipe({ optional: true }))
    isActive?: boolean,
  ) {
    return this.announcementsService.findAll(
      page,
      limit,
      search,
      type,
      audience,
      isActive,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy announcement theo ID' })
  @ApiSuccessResponse(AnnouncementDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.announcementsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo announcement mới' })
  @ApiSuccessResponse(AnnouncementDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateAnnouncementDto, @CurrentUser() user: AppUser) {
    return this.announcementsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật announcement' })
  @ApiSuccessResponse(AnnouncementDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAnnouncementDto,
  ) {
    return this.announcementsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Xoá announcement (hard delete)' })
  @ApiSuccessResponse(AnnouncementDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.announcementsService.remove(id);
  }
}
