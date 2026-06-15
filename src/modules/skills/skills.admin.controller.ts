import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseBoolPipe,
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
import { SkillsService } from './skills.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { SkillDto } from './dto/skill.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-skills')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/skills')
export class SkillsAdminController {
  constructor(private readonly skillsService: SkillsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ kỹ năng' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiPaginatedResponse(SkillDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('status', new ParseBoolPipe({ optional: true })) status?: boolean,
  ) {
    return this.skillsService.findAll(page, limit, search, status);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy kỹ năng theo ID' })
  @ApiSuccessResponse(SkillDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.skillsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo kỹ năng mới' })
  @ApiSuccessResponse(SkillDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateSkillDto, @CurrentUser() user: AppUser) {
    return this.skillsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật kỹ năng' })
  @ApiSuccessResponse(SkillDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSkillDto) {
    return this.skillsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete kỹ năng' })
  @ApiSuccessResponse(SkillDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.skillsService.remove(id);
  }
}
