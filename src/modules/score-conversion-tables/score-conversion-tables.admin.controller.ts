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
import { SectionResultType, SkillType } from '@prisma/client';
import { ScoreConversionTablesService } from './score-conversion-tables.service';
import { CreateSectionConversionTableDto } from './dto/create-section-conversion-table.dto';
import { UpdateSectionConversionTableDto } from './dto/update-section-conversion-table.dto';
import { SectionConversionTableDto } from './dto/section-conversion-table.dto';
import { CreateSectionConversionRuleDto } from './dto/create-section-conversion-rule.dto';
import { UpdateSectionConversionRuleDto } from './dto/update-section-conversion-rule.dto';
import { SectionConversionRuleDto } from './dto/section-conversion-rule.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-score-conversion-tables')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/score-conversion-tables')
export class ScoreConversionTablesAdminController {
  constructor(private readonly service: ScoreConversionTablesService) {}

  // ====== TABLE ======

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy danh sách conversion tables' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'resultType', required: false, enum: SectionResultType })
  @ApiQuery({ name: 'skill', required: false, enum: SkillType })
  @ApiPaginatedResponse(SectionConversionTableDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query(
      'resultType',
      new ParseEnumPipe(SectionResultType, { optional: true }),
    )
    resultType?: SectionResultType,
    @Query('skill', new ParseEnumPipe(SkillType, { optional: true }))
    skill?: SkillType,
  ) {
    return this.service.findAllTables(page, limit, resultType, skill);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy table (kèm rules)' })
  @ApiSuccessResponse(SectionConversionTableDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findTableById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo conversion table' })
  @ApiSuccessResponse(SectionConversionTableDto, {
    status: HttpStatus.CREATED,
  })
  create(
    @Body() dto: CreateSectionConversionTableDto,
    @CurrentUser() user: AppUser,
  ) {
    return this.service.createTable(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật conversion table' })
  @ApiSuccessResponse(SectionConversionTableDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSectionConversionTableDto,
  ) {
    return this.service.updateTable(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete conversion table' })
  @ApiSuccessResponse(SectionConversionTableDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.removeTable(id);
  }

  // ====== RULE (nested) ======

  @Post(':tableId/rules')
  @ApiOperation({ summary: '[ADMIN] Thêm rule vào table' })
  @ApiSuccessResponse(SectionConversionRuleDto, { status: HttpStatus.CREATED })
  createRule(
    @Param('tableId', ParseUUIDPipe) tableId: string,
    @Body() dto: CreateSectionConversionRuleDto,
  ) {
    return this.service.createRule(tableId, dto);
  }

  @Patch('rules/:id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật rule' })
  @ApiSuccessResponse(SectionConversionRuleDto)
  updateRule(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSectionConversionRuleDto,
  ) {
    return this.service.updateRule(id, dto);
  }

  @Delete('rules/:id')
  @ApiOperation({ summary: '[ADMIN] Xoá rule' })
  @ApiSuccessResponse(SectionConversionRuleDto)
  removeRule(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.removeRule(id);
  }
}
