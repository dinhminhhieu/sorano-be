import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GrammarCategoriesService } from './grammar-categories.service';
import { CreateGrammarCategoryDto } from './dto/create-grammar-category.dto';
import { UpdateGrammarCategoryDto } from './dto/update-grammar-category.dto';
import { GrammarCategoryDto } from './dto/grammar-category.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-grammar-categories')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/grammar-categories')
export class GrammarCategoriesAdminController {
  constructor(
    private readonly grammarCategoriesService: GrammarCategoriesService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ grammar category' })
  @ApiPaginatedResponse(GrammarCategoryDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.grammarCategoriesService.findAll(page, limit, search);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy grammar category theo ID' })
  @ApiSuccessResponse(GrammarCategoryDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.grammarCategoriesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo grammar category mới' })
  @ApiSuccessResponse(GrammarCategoryDto, { status: HttpStatus.CREATED })
  create(
    @Body() dto: CreateGrammarCategoryDto,
    @CurrentUser() user: AppUser,
  ) {
    return this.grammarCategoriesService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật grammar category' })
  @ApiSuccessResponse(GrammarCategoryDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateGrammarCategoryDto,
  ) {
    return this.grammarCategoriesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete grammar category' })
  @ApiSuccessResponse(GrammarCategoryDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.grammarCategoriesService.remove(id);
  }
}
