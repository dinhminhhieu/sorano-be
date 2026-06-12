import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { EmailStatus } from '@prisma/client';
import { BulkEmailService } from './bulk-email.service';
import { SendBulkEmailDto } from './dto/bulk-email/send-bulk-email.dto';
import { SendBulkEmailResultDto } from './dto/bulk-email/send-bulk-email-result.dto';
import { EmailLogDto } from './dto/bulk-email/email-log.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AppUser } from 'src/common/types/app-user.type';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import { ParseIntPipe } from '@nestjs/common';

@ApiTags('admin-emails')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/emails')
export class BulkEmailAdminController {
  constructor(private readonly bulkEmailService: BulkEmailService) {}

  @Post('send')
  @ApiOperation({
    summary:
      '[ADMIN] Gửi bulk email cho danh sách user (USER_IDS) hoặc toàn bộ user active (ALL_USERS)',
  })
  @ApiSuccessResponse(SendBulkEmailResultDto, { status: HttpStatus.CREATED })
  send(@Body() dto: SendBulkEmailDto, @CurrentUser() admin: AppUser) {
    return this.bulkEmailService.sendBulk(dto, admin.id);
  }

  @Get('logs')
  @ApiOperation({
    summary:
      '[ADMIN] Lịch sử gửi email (filter batchId/recipientUserId/status)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'batchId', required: false, type: String })
  @ApiQuery({ name: 'recipientUserId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: EmailStatus })
  @ApiPaginatedResponse(EmailLogDto)
  findLogs(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('batchId') batchId?: string,
    @Query('recipientUserId') recipientUserId?: string,
    @Query('status') status?: EmailStatus,
  ) {
    return this.bulkEmailService.findEmailLogs({
      batchId,
      recipientUserId,
      status,
      page,
      limit,
    });
  }
}
