import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GradingSessionsService } from './grading-sessions.service';
import { GradingSessionDto } from './dto/grading-session.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Role } from 'src/common/constants/roles.constant';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('grading-sessions')
@ApiBearerAuth()
@Controller('grading-sessions')
export class GradingSessionsController {
  constructor(
    private readonly gradingSessionsService: GradingSessionsService,
  ) {}

  @Get(':id')
  @ApiOperation({
    summary:
      'Xem grading session (user xem của submission mình, admin xem mọi)',
  })
  @ApiSuccessResponse(GradingSessionDto)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AppUser,
  ) {
    return this.gradingSessionsService.findById(
      id,
      user.id,
      user.role === Role.ADMIN,
    );
  }
}
