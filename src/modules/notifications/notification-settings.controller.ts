import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationSettingsService } from './notification-settings.service';
import { NotificationSettingDto } from './dto/notification-setting.dto';
import { UpdateNotificationSettingDto } from './dto/update-notification-setting.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('notification-settings')
@ApiBearerAuth()
@Controller('notification-settings')
export class NotificationSettingsController {
  constructor(private readonly settingsService: NotificationSettingsService) {}

  @Get()
  @ApiOperation({
    summary: 'Lấy cài đặt thông báo của tôi (tạo mặc định nếu chưa có)',
  })
  @ApiSuccessResponse(NotificationSettingDto)
  getMine(@CurrentUser() user: AppUser) {
    return this.settingsService.getMine(user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Cập nhật cài đặt thông báo' })
  @ApiSuccessResponse(NotificationSettingDto)
  update(
    @CurrentUser() user: AppUser,
    @Body() dto: UpdateNotificationSettingDto,
  ) {
    return this.settingsService.update(user.id, dto);
  }
}
