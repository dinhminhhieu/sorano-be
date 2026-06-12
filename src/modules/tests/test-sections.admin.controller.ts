import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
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
import { TestSectionsService } from './test-sections.service';
import { CreateTestSectionDto } from './dto/create-test-section.dto';
import { UpdateTestSectionDto } from './dto/update-test-section.dto';
import { TestSectionDto } from './dto/test-section.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('admin-test-sections')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/test-sections')
export class TestSectionsAdminController {
  constructor(private readonly testSectionsService: TestSectionsService) {}

  @Get()
  @ApiOperation({
    summary: '[ADMIN] Lấy danh sách section theo testId (bắt buộc)',
  })
  @ApiQuery({ name: 'testId', required: true, type: String })
  @ApiSuccessResponse(TestSectionDto, { isArray: true })
  findByTestId(@Query('testId', ParseUUIDPipe) testId: string) {
    return this.testSectionsService.findByTestId(testId);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy section theo ID (kèm questionsCount)' })
  @ApiSuccessResponse(TestSectionDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.testSectionsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo section mới cho 1 test' })
  @ApiSuccessResponse(TestSectionDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateTestSectionDto) {
    return this.testSectionsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật section' })
  @ApiSuccessResponse(TestSectionDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTestSectionDto,
  ) {
    return this.testSectionsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary:
      '[ADMIN] Xoá section (hard delete; questions/results trong section cũng bị xoá theo cascade)',
  })
  @ApiSuccessResponse(TestSectionDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.testSectionsService.remove(id);
  }
}
