import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { TestType } from '@prisma/client';
import { TestsService } from './tests.service';
import { TestDto } from './dto/test.dto';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';

@ApiTags('tests')
@ApiBearerAuth()
@Controller('tests')
export class TestsController {
  constructor(private readonly testsService: TestsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách test đang published (filter optional)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, enum: TestType })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiPaginatedResponse(TestDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('type') type?: TestType,
    @Query('levelId') levelId?: string,
  ) {
    return this.testsService.findForClient(page, limit, search, type, levelId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết test kèm sections (không có câu hỏi)' })
  @ApiSuccessResponse(TestDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.testsService.findByIdForClient(id);
  }
}
