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
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UnitsService } from './units.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { UnitDto } from './dto/unit.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-units')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/units')
export class UnitsAdminController {
  constructor(private readonly unitsService: UnitsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Danh sách units (filter theo courseId)' })
  @ApiQuery({ name: 'courseId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiPaginatedResponse(UnitDto)
  findAll(
    @Query('courseId') courseId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    return this.unitsService.findAll({ courseId, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Chi tiết unit' })
  @ApiSuccessResponse(UnitDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.unitsService.findById(id);
  }

  @Post()
  @ApiOperation({
    summary:
      '[ADMIN] Tạo unit (tự increment Course.totalUnits trong transaction)',
  })
  @ApiSuccessResponse(UnitDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateUnitDto, @CurrentUser() user: AppUser) {
    return this.unitsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật unit' })
  @ApiSuccessResponse(UnitDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUnitDto) {
    return this.unitsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: '[ADMIN] Soft-delete unit (tự decrement Course.totalUnits)',
  })
  @ApiSuccessResponse(UnitDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.unitsService.remove(id);
  }
}
