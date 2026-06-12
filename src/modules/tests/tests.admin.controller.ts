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
import { TestType } from '@prisma/client';
import { TestsService } from './tests.service';
import { CreateTestDto } from './dto/create-test.dto';
import { UpdateTestDto } from './dto/update-test.dto';
import { TestDto } from './dto/test.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-tests')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/tests')
export class TestsAdminController {
  constructor(private readonly testsService: TestsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ test (filter optional)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, enum: TestType })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiQuery({ name: 'isPublished', required: false, type: Boolean })
  @ApiPaginatedResponse(TestDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('type') type?: TestType,
    @Query('levelId') levelId?: string,
    @Query('isPublished', new ParseBoolPipe({ optional: true }))
    isPublished?: boolean,
  ) {
    return this.testsService.findAll(
      page,
      limit,
      search,
      type,
      levelId,
      isPublished,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: '[ADMIN] Lấy test theo ID (kèm sections và counts)',
  })
  @ApiSuccessResponse(TestDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.testsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo test mới' })
  @ApiSuccessResponse(TestDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateTestDto, @CurrentUser() user: AppUser) {
    return this.testsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      '[ADMIN] Cập nhật test. Khi chuyển isPublished=true lần đầu sẽ tự set publishedAt',
  })
  @ApiSuccessResponse(TestDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTestDto) {
    return this.testsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete test' })
  @ApiSuccessResponse(TestDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.testsService.remove(id);
  }
}
