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
import { ApplicableSkill } from '@prisma/client';
import { RubricsService } from './rubrics.service';
import { CreateRubricDto } from './dto/create-rubric.dto';
import { UpdateRubricDto } from './dto/update-rubric.dto';
import { RubricDto } from './dto/rubric.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-rubrics')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/rubrics')
export class RubricsAdminController {
  constructor(private readonly rubricsService: RubricsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy danh sách rubric' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'applicableSkill', required: false, enum: ApplicableSkill })
  @ApiPaginatedResponse(RubricDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query(
      'applicableSkill',
      new ParseEnumPipe(ApplicableSkill, { optional: true }),
    )
    applicableSkill?: ApplicableSkill,
  ) {
    return this.rubricsService.findAllRubrics(page, limit, applicableSkill);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy rubric (kèm versions)' })
  @ApiSuccessResponse(RubricDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rubricsService.findRubricById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo rubric mới' })
  @ApiSuccessResponse(RubricDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateRubricDto, @CurrentUser() user: AppUser) {
    return this.rubricsService.createRubric(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật rubric (logical entity)' })
  @ApiSuccessResponse(RubricDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateRubricDto) {
    return this.rubricsService.updateRubric(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete rubric' })
  @ApiSuccessResponse(RubricDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.rubricsService.removeRubric(id);
  }
}
