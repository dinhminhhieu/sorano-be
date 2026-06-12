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
import { FaqsService } from './faqs.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { FaqDto } from './dto/faq.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-faqs')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/faqs')
export class FaqsAdminController {
  constructor(private readonly faqsService: FaqsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Danh sách FAQ (filter optional)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiPaginatedResponse(FaqDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('isActive', new ParseBoolPipe({ optional: true }))
    isActive?: boolean,
  ) {
    return this.faqsService.findAll(page, limit, search, category, isActive);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy FAQ theo ID' })
  @ApiSuccessResponse(FaqDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.faqsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo FAQ mới' })
  @ApiSuccessResponse(FaqDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateFaqDto, @CurrentUser() user: AppUser) {
    return this.faqsService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật FAQ' })
  @ApiSuccessResponse(FaqDto)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateFaqDto) {
    return this.faqsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete FAQ' })
  @ApiSuccessResponse(FaqDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.faqsService.remove(id);
  }
}
