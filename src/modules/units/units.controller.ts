import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UnitsService } from './units.service';
import { UnitDto } from './dto/unit.dto';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';

@ApiTags('units')
@ApiBearerAuth()
@Controller('units')
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách units (filter theo courseId)' })
  @ApiPaginatedResponse(UnitDto)
  findAll(
    @Query('courseId') courseId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.unitsService.findAll({ courseId, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết unit' })
  @ApiSuccessResponse(UnitDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.unitsService.findById(id);
  }
}
