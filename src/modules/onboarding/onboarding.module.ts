import { Module } from '@nestjs/common';
import { OnboardingController } from './onboarding.controller';
import { OnboardingAdminController } from './onboarding.admin.controller';
import { OnboardingService } from './onboarding.service';

@Module({
  controllers: [OnboardingController, OnboardingAdminController],
  providers: [OnboardingService],
  exports: [OnboardingService],
})
export class OnboardingModule {}
