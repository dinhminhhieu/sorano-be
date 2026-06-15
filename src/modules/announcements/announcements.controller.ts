import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AnnouncementsService } from './announcements.service';
import { AnnouncementClientDto } from './dto/announcement-client.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import { UnreadCountDto } from 'src/common/dto/unread-count.dto';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('announcements')
@ApiBearerAuth()
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Get()
  @ApiOperation({
    summary:
      'Danh sách thông báo đang hiển thị cho user (pin lên đầu, kèm isRead)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiPaginatedResponse(AnnouncementClientDto)
  findActive(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.announcementsService.findActiveForClient(user.id, page, limit);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Số thông báo chưa đọc (badge)' })
  @ApiSuccessResponse(UnreadCountDto)
  unreadCount(@CurrentUser() user: AppUser) {
    return this.announcementsService.unreadCount(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết 1 thông báo (deep-link từ push)' })
  @ApiSuccessResponse(AnnouncementClientDto)
  findOne(
    @CurrentUser() user: AppUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.announcementsService.findActiveById(user.id, id);
  }

  @Patch(':id/read')
  @ApiOperation({
    summary: 'Đánh dấu 1 thông báo đã đọc (trả về số chưa đọc còn lại)',
  })
  @ApiSuccessResponse(UnreadCountDto)
  markRead(
    @CurrentUser() user: AppUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.announcementsService.markRead(user.id, id);
  }
}
