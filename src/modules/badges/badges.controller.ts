import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BadgesService } from './badges.service';
import { BadgesDto } from './dto/badges.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('badges')
@ApiBearerAuth()
@Controller('me/badges')
export class BadgesController {
  constructor(private readonly badgesService: BadgesService) {}

  @Get()
  @ApiOperation({
    summary:
      'Gộp badge chưa đọc (notifications + announcements) — endpoint FE poll thay cho 2 endpoint unread-count riêng lẻ',
  })
  @ApiSuccessResponse(BadgesDto)
  getBadges(@CurrentUser() user: AppUser) {
    return this.badgesService.getBadges(user.id);
  }
}
