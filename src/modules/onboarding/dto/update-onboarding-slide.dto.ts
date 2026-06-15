import { PartialType } from '@nestjs/swagger';
import { CreateOnboardingSlideDto } from './create-onboarding-slide.dto';

export class UpdateOnboardingSlideDto extends PartialType(
  CreateOnboardingSlideDto,
) {}
