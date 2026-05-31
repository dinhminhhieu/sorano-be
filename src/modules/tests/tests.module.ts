import { Module } from '@nestjs/common';
import { TestsAdminController } from './tests.admin.controller';
import { TestSectionsAdminController } from './test-sections.admin.controller';
import { TestsService } from './tests.service';
import { TestSectionsService } from './test-sections.service';

@Module({
  controllers: [TestsAdminController, TestSectionsAdminController],
  providers: [TestsService, TestSectionsService],
  exports: [TestsService, TestSectionsService],
})
export class TestsModule {}
