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
import { EmailTemplatesService } from './email-templates.service';
import { CreateEmailTemplateDto } from './dto/email-template/create-email-template.dto';
import { UpdateEmailTemplateDto } from './dto/email-template/update-email-template.dto';
import { EmailTemplateDto } from './dto/email-template/email-template.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AppUser } from 'src/common/types/app-user.type';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';

@ApiTags('admin-email-templates')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/email-templates')
export class EmailTemplatesAdminController {
  constructor(private readonly emailTemplatesService: EmailTemplatesService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Danh sách mẫu email (lọc + phân trang)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiPaginatedResponse(EmailTemplateDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('isActive', new ParseBoolPipe({ optional: true }))
    isActive?: boolean,
  ) {
    return this.emailTemplatesService.findAll({
      page,
      limit,
      search,
      isActive,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Chi tiết mẫu email theo ID' })
  @ApiSuccessResponse(EmailTemplateDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.emailTemplatesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo mẫu email mới' })
  @ApiSuccessResponse(EmailTemplateDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateEmailTemplateDto, @CurrentUser() admin: AppUser) {
    return this.emailTemplatesService.create(dto, admin.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật mẫu email' })
  @ApiSuccessResponse(EmailTemplateDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEmailTemplateDto,
  ) {
    return this.emailTemplatesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Xoá mẫu email (soft delete)' })
  @ApiSuccessResponse(EmailTemplateDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.emailTemplatesService.remove(id);
  }
}
