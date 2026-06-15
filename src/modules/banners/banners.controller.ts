import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { BannersService } from './banners.service';
import { BannerDto } from './dto/banner.dto';
import { BannerCounterDto } from './dto/banner-counter.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('banners')
@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Danh sách banner đang hiển thị (active + trong thời gian)',
  })
  @ApiQuery({
    name: 'position',
    required: false,
    type: String,
    description: 'Lọc theo vị trí: home_top / popup / sidebar...',
  })
  @ApiSuccessResponse(BannerDto, { isArray: true })
  findActive(@Query('position') position?: string) {
    return this.bannersService.findActive(position);
  }

  @Post(':id/view')
  @Public()
  @ApiOperation({ summary: 'Ghi nhận 1 lượt xem banner' })
  @ApiSuccessResponse(BannerCounterDto)
  trackView(@Param('id', ParseUUIDPipe) id: string) {
    return this.bannersService.incrementView(id);
  }

  @Post(':id/click')
  @Public()
  @ApiOperation({ summary: 'Ghi nhận 1 lượt click banner' })
  @ApiSuccessResponse(BannerCounterDto)
  trackClick(@Param('id', ParseUUIDPipe) id: string) {
    return this.bannersService.incrementClick(id);
  }
}
