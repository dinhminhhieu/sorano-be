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
import { OnboardingService } from './onboarding.service';
import { CreateOnboardingSlideDto } from './dto/create-onboarding-slide.dto';
import { UpdateOnboardingSlideDto } from './dto/update-onboarding-slide.dto';
import { OnboardingSlideDto } from './dto/onboarding-slide.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-onboarding')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/onboarding')
export class OnboardingAdminController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get()
  @ApiOperation({
    summary: '[ADMIN] Danh sách onboarding slide (filter optional)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiPaginatedResponse(OnboardingSlideDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('isActive', new ParseBoolPipe({ optional: true }))
    isActive?: boolean,
  ) {
    return this.onboardingService.findAll(page, limit, search, isActive);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy onboarding slide theo ID' })
  @ApiSuccessResponse(OnboardingSlideDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.onboardingService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo onboarding slide mới' })
  @ApiSuccessResponse(OnboardingSlideDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateOnboardingSlideDto, @CurrentUser() user: AppUser) {
    return this.onboardingService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật onboarding slide' })
  @ApiSuccessResponse(OnboardingSlideDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOnboardingSlideDto,
  ) {
    return this.onboardingService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete onboarding slide' })
  @ApiSuccessResponse(OnboardingSlideDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.onboardingService.remove(id);
  }
}
