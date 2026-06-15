import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SkillsService } from './skills.service';
import { SkillDto } from './dto/skill.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('skills')
@ApiBearerAuth()
@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách kỹ năng đang active' })
  @ApiSuccessResponse(SkillDto, { isArray: true })
  findAll() {
    return this.skillsService.findPublished();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Chi tiết kỹ năng theo slug' })
  @ApiSuccessResponse(SkillDto)
  findBySlug(@Param('slug') slug: string) {
    return this.skillsService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết kỹ năng theo ID' })
  @ApiSuccessResponse(SkillDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.skillsService.findById(id);
  }
}
