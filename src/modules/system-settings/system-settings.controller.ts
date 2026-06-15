import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SystemSettingsService } from './system-settings.service';
import { PublicSystemSettingDto } from './dto/public-system-setting.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('system-settings')
@Controller('system-settings')
export class SystemSettingsController {
  constructor(private readonly systemSettingsService: SystemSettingsService) {}

  @Get('public')
  @Public()
  @ApiOperation({
    summary: 'Các cấu hình công khai cho client/app (isPublic=true)',
  })
  @ApiSuccessResponse(PublicSystemSettingDto, { isArray: true })
  findPublic() {
    return this.systemSettingsService.findPublic();
  }
}
