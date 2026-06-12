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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AccentType } from '@prisma/client';
import { ListeningTracksService } from './listening-tracks.service';
import { CreateListeningTrackDto } from './dto/create-listening-track.dto';
import { UpdateListeningTrackDto } from './dto/update-listening-track.dto';
import { ListeningTrackDto } from './dto/listening-track.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';
import {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('admin-listening-tracks')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/listening-tracks')
export class ListeningTracksAdminController {
  constructor(
    private readonly listeningTracksService: ListeningTracksService,
  ) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ listening track' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'levelId', required: false, type: String })
  @ApiQuery({ name: 'topicId', required: false, type: String })
  @ApiQuery({ name: 'accent', required: false, enum: AccentType })
  @ApiPaginatedResponse(ListeningTrackDto)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('levelId') levelId?: string,
    @Query('topicId') topicId?: string,
    @Query('accent') accent?: AccentType,
  ) {
    return this.listeningTracksService.findAll(
      page,
      limit,
      search,
      levelId,
      topicId,
      accent,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy listening track theo ID' })
  @ApiSuccessResponse(ListeningTrackDto)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.listeningTracksService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo listening track mới' })
  @ApiSuccessResponse(ListeningTrackDto, { status: HttpStatus.CREATED })
  create(@Body() dto: CreateListeningTrackDto, @CurrentUser() user: AppUser) {
    return this.listeningTracksService.create(dto, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật listening track' })
  @ApiSuccessResponse(ListeningTrackDto)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateListeningTrackDto,
  ) {
    return this.listeningTracksService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Soft-delete listening track' })
  @ApiSuccessResponse(ListeningTrackDto)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.listeningTracksService.remove(id);
  }
}
