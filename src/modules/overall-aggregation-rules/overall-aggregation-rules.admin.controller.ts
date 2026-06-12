import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseEnumPipe,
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
import { OverallAggregationMethod } from '@prisma/client';
import { OverallAggregationRulesService } from './overall-aggregation-rules.service';
import { CreateOverallAggregationRuleDto } from './dto/create-overall-aggregation-rule.dto';
import { UpdateOverallAggregationRuleDto } from './dto/update-overall-aggregation-rule.dto';
import { OverallAggregationRuleDto } from './dto/overall-aggregation-rule.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-overall-aggregation-rules')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/overall-aggregation-rules')
export class OverallAggregationRulesAdminController {
  constructor(private readonly rulesService: OverallAggregationRulesService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy danh sách rule gộp điểm tổng' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'method', required: false, enum: OverallAggregationMethod })
  @ApiPaginatedResponse(OverallAggregationRuleDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query(
      'method',
      new ParseEnumPipe(OverallAggregationMethod, { optional: true }),
    )
    method?: OverallAggregationMethod,
  ) {
    return this.rulesService.findAll(page, limit, method);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy rule theo ID' })
  @ApiSuccessResponse(OverallAggregationRuleDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rulesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo aggregation rule mới' })
  @ApiSuccessResponse(OverallAggregationRuleDto, { status: HttpStatus.CREATED })
  create(
    @Body() dto: CreateOverallAggregationRuleDto,
    @CurrentUser() user: AppUser,
  ) {
    return this.rulesService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật aggregation rule' })
  @ApiSuccessResponse(OverallAggregationRuleDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOverallAggregationRuleDto,
  ) {
    return this.rulesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete aggregation rule' })
  @ApiSuccessResponse(OverallAggregationRuleDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.rulesService.remove(id);
  }
}
