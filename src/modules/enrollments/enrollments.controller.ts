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
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ProgressStatus } from '@prisma/client';
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { EnrollmentDto } from './dto/enrollment.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('enrollments')
@ApiBearerAuth()
@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Đăng ký một khoá học' })
  @ApiSuccessResponse(EnrollmentDto, { status: HttpStatus.CREATED })
  enroll(@Body() dto: CreateEnrollmentDto, @CurrentUser() user: AppUser) {
    return this.enrollmentsService.enroll(user.id, dto.courseId);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách khoá học user đã đăng ký' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ProgressStatus })
  @ApiPaginatedResponse(EnrollmentDto)
  findMy(
    @CurrentUser() user: AppUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: ProgressStatus,
  ) {
    return this.enrollmentsService.findMy(user.id, { page, limit, status });
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Trạng thái đăng ký của user cho 1 course' })
  @ApiSuccessResponse(EnrollmentDto)
  findMyByCourse(
    @CurrentUser() user: AppUser,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    return this.enrollmentsService.findMyByCourse(user.id, courseId);
  }

  @Delete('course/:courseId')
  @ApiOperation({ summary: 'Huỷ đăng ký khoá học' })
  @ApiSuccessResponse()
  unenroll(
    @CurrentUser() user: AppUser,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    return this.enrollmentsService.unenroll(user.id, courseId);
  }
}
