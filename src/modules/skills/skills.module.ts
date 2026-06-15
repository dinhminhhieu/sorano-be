import { Module } from '@nestjs/common';
import { SkillsController } from './skills.controller';
import { SkillsAdminController } from './skills.admin.controller';
import { SkillsService } from './skills.service';

@Module({
  controllers: [SkillsController, SkillsAdminController],
  providers: [SkillsService],
  exports: [SkillsService],
})
export class SkillsModule {}
