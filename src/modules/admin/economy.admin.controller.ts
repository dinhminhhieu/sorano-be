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
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { EconomyService } from './economy.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import { CoinTransactionDto } from './dto/economy/coin-transaction.dto';
import { XPRedemptionDto } from './dto/economy/xp-redemption.dto';
import { TestUnlockDto } from './dto/economy/test-unlock.dto';
import { AdjustCoinsDto } from './dto/economy/adjust-coins.dto';
import { AdjustXpDto } from './dto/economy/adjust-xp.dto';
import { GrantTestUnlockDto } from './dto/economy/grant-test-unlock.dto';

@ApiTags('admin-economy')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/economy')
export class EconomyAdminController {
  constructor(private readonly economyService: EconomyService) {}

  // ============================================================
  // LEDGER (read-only)
  // ============================================================

  @Get('coin-transactions')
  @ApiOperation({
    summary: '[ADMIN] Danh sách giao dịch coin (filter userId/reason/date)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'reason', required: false, type: String })
  @ApiQuery({ name: 'from', required: false, type: String })
  @ApiQuery({ name: 'to', required: false, type: String })
  @ApiPaginatedResponse(CoinTransactionDto)
  findCoinTransactions(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('reason') reason?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.economyService.findCoinTransactions({
      userId,
      reason,
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
      page,
      limit,
    });
  }

  @Get('xp-redemptions')
  @ApiOperation({
    summary: '[ADMIN] Danh sách XP → coin redemption (filter userId/date)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'from', required: false, type: String })
  @ApiQuery({ name: 'to', required: false, type: String })
  @ApiPaginatedResponse(XPRedemptionDto)
  findXpRedemptions(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.economyService.findXpRedemptions({
      userId,
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
      page,
      limit,
    });
  }

  @Get('test-unlocks')
  @ApiOperation({
    summary: '[ADMIN] Danh sách user đã mở khoá test (filter userId/testId)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'testId', required: false, type: String })
  @ApiPaginatedResponse(TestUnlockDto)
  findTestUnlocks(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('testId') testId?: string,
  ) {
    return this.economyService.findTestUnlocks({ userId, testId, page, limit });
  }

  // ============================================================
  // ACTIONS
  // ============================================================

  @Post('users/:userId/adjust-coins')
  @ApiOperation({
    summary:
      '[ADMIN] Cộng/trừ coin thủ công cho user (ghi CoinTransaction với reason=admin_adjust)',
  })
  @ApiSuccessResponse()
  adjustCoins(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: AdjustCoinsDto,
  ) {
    return this.economyService.adjustCoins(userId, dto.amount, dto.note);
  }

  @Post('users/:userId/adjust-xp')
  @ApiOperation({
    summary:
      '[ADMIN] Cộng/trừ XP thủ công (totalXp chỉ tăng, amount âm chỉ trừ spendableXp)',
  })
  @ApiSuccessResponse()
  adjustXp(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: AdjustXpDto,
  ) {
    return this.economyService.adjustXp(userId, dto.amount, dto.note);
  }

  @Post('test-unlocks')
  @ApiOperation({
    summary: '[ADMIN] Cấp unlock test cho user (miễn phí, không trừ coin)',
  })
  @ApiSuccessResponse(TestUnlockDto, { status: HttpStatus.CREATED })
  grantTestUnlock(@Body() dto: GrantTestUnlockDto) {
    return this.economyService.grantTestUnlock(dto.userId, dto.testId);
  }

  @Delete('test-unlocks/:id')
  @ApiOperation({ summary: '[ADMIN] Thu hồi unlock test (hard delete)' })
  @ApiSuccessResponse(TestUnlockDto)
  revokeTestUnlock(@Param('id', ParseUUIDPipe) id: string) {
    return this.economyService.revokeTestUnlock(id);
  }
}
