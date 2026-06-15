import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DifficultiesService } from './difficulties.service';
import { DifficultyDto } from './dto/difficulty.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('difficulties')
@ApiBearerAuth()
@Controller('difficulties')
export class DifficultiesController {
  constructor(private readonly difficultiesService: DifficultiesService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách độ khó đang active' })
  @ApiSuccessResponse(DifficultyDto, { isArray: true })
  findAll() {
    return this.difficultiesService.findPublished();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Chi tiết độ khó theo slug' })
  @ApiSuccessResponse(DifficultyDto)
  findBySlug(@Param('slug') slug: string) {
    return this.difficultiesService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết độ khó theo ID' })
  @ApiSuccessResponse(DifficultyDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.difficultiesService.findById(id);
  }
}
