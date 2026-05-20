import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LevelsService } from './levels.service';
import { LevelDto } from './dto/level.dto';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('levels')
@ApiBearerAuth()
@Controller('levels')
export class LevelsController {
  constructor(private readonly levelsService: LevelsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách level đang active (CEFR A1..C2)' })
  @ApiSuccessResponse(LevelDto, { isArray: true })
  findAll() {
    return this.levelsService.findPublished();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết 1 level theo ID' })
  @ApiSuccessResponse(LevelDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.levelsService.findById(id);
  }
}
