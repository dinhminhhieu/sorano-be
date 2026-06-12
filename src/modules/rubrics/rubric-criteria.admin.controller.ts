import {
  Body,
  Controller,
  Delete,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RubricsService } from './rubrics.service';
import { CreateRubricCriterionDto } from './dto/create-rubric-criterion.dto';
import { UpdateRubricCriterionDto } from './dto/update-rubric-criterion.dto';
import { RubricCriterionDto } from './dto/rubric-criterion.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('admin-rubric-criteria')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin')
export class RubricCriteriaAdminController {
  constructor(private readonly rubricsService: RubricsService) {}

  @Post('rubric-versions/:versionId/criteria')
  @ApiOperation({
    summary:
      '[ADMIN] Thêm criterion vào version (chỉ khi version chưa publish)',
  })
  @ApiSuccessResponse(RubricCriterionDto, { status: HttpStatus.CREATED })
  create(
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @Body() dto: CreateRubricCriterionDto,
  ) {
    return this.rubricsService.createCriterion(versionId, dto);
  }

  @Patch('rubric-criteria/:id')
  @ApiOperation({
    summary: '[ADMIN] Cập nhật criterion (chỉ khi version chưa publish)',
  })
  @ApiSuccessResponse(RubricCriterionDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRubricCriterionDto,
  ) {
    return this.rubricsService.updateCriterion(id, dto);
  }

  @Delete('rubric-criteria/:id')
  @ApiOperation({
    summary: '[ADMIN] Xoá criterion (chỉ khi version chưa publish)',
  })
  @ApiSuccessResponse(RubricCriterionDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.rubricsService.removeCriterion(id);
  }
}
