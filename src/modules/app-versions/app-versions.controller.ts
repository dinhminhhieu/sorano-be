import { Controller, Get, ParseEnumPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { DevicePlatform } from '@prisma/client';
import { AppVersionsService } from './app-versions.service';
import { AppVersionCheckDto } from './dto/app-version-check.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('app-versions')
@Controller('app-versions')
export class AppVersionsController {
  constructor(private readonly appVersionsService: AppVersionsService) {}

  @Get('check')
  @Public()
  @ApiOperation({
    summary: 'Kiểm tra phiên bản mới nhất / có cần force update không',
  })
  @ApiQuery({ name: 'platform', required: true, enum: DevicePlatform })
  @ApiQuery({
    name: 'currentVersion',
    required: false,
    type: String,
    example: '1.2.0',
    description:
      'Version app hiện tại (semver). Bỏ trống = chỉ lấy bản mới nhất.',
  })
  @ApiSuccessResponse(AppVersionCheckDto)
  check(
    @Query('platform', new ParseEnumPipe(DevicePlatform))
    platform: DevicePlatform,
    @Query('currentVersion') currentVersion?: string,
  ) {
    return this.appVersionsService.checkVersion(platform, currentVersion);
  }
}
