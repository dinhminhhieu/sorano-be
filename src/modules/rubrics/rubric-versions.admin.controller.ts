import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RubricsService } from './rubrics.service';
import { CreateRubricVersionDto } from './dto/create-rubric-version.dto';
import { UpdateRubricVersionDto } from './dto/update-rubric-version.dto';
import { RubricVersionDto } from './dto/rubric-version.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('admin-rubric-versions')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin')
export class RubricVersionsAdminController {
  constructor(private readonly rubricsService: RubricsService) {}

  @Post('rubrics/:rubricId/versions')
  @ApiOperation({
    summary:
      '[ADMIN] Tạo version mới cho rubric (auto-increment version number)',
  })
  @ApiSuccessResponse(RubricVersionDto, { status: HttpStatus.CREATED })
  create(
    @Param('rubricId', ParseUUIDPipe) rubricId: string,
    @Body() dto: CreateRubricVersionDto,
  ) {
    return this.rubricsService.createVersion(rubricId, dto);
  }

  @Get('rubric-versions/:id')
  @ApiOperation({ summary: '[ADMIN] Lấy version (kèm criteria)' })
  @ApiSuccessResponse(RubricVersionDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rubricsService.findVersionById(id);
  }

  @Patch('rubric-versions/:id')
  @ApiOperation({
    summary: '[ADMIN] Cập nhật version (chỉ khi chưa publish)',
  })
  @ApiSuccessResponse(RubricVersionDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRubricVersionDto,
  ) {
    return this.rubricsService.updateVersion(id, dto);
  }
}
