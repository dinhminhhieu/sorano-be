import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DevicesService } from './devices.service';
import { RegisterDeviceDto } from './dto/register-device.dto';
import { DeviceTokenDto } from './dto/device-token.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('devices')
@ApiBearerAuth()
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  @ApiOperation({
    summary: 'Đăng ký / cập nhật push token của thiết bị (sau khi cấp quyền)',
  })
  @ApiSuccessResponse(DeviceTokenDto, { status: HttpStatus.CREATED })
  register(@CurrentUser() user: AppUser, @Body() dto: RegisterDeviceDto) {
    return this.devicesService.register(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách thiết bị đang active của tôi' })
  @ApiSuccessResponse(DeviceTokenDto, { isArray: true })
  findMy(@CurrentUser() user: AppUser) {
    return this.devicesService.findMy(user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xoá 1 thiết bị của tôi (vd khi logout)' })
  @ApiSuccessResponse()
  remove(@CurrentUser() user: AppUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.devicesService.remove(user.id, id);
  }
}
