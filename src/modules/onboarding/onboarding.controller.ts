import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OnboardingService } from './onboarding.service';
import { OnboardingSlideDto } from './dto/onboarding-slide.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';

@ApiTags('onboarding')
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary:
      'Danh sách onboarding slide đang hiển thị (active), sắp theo thứ tự',
  })
  @ApiSuccessResponse(OnboardingSlideDto, { isArray: true })
  findActive() {
    return this.onboardingService.findActive();
  }
}
