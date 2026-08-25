import { Module } from '@nestjs/common';
import { TestsController } from './tests.controller';
import { TestsAdminController } from './tests.admin.controller';
import { TestSectionsAdminController } from './test-sections.admin.controller';
import { TestsService } from './tests.service';
import { TestSectionsService } from './test-sections.service';

@Module({
  controllers: [
    TestsController,
    TestsAdminController,
    TestSectionsAdminController,
  ],
  providers: [TestsService, TestSectionsService],
  exports: [TestsService, TestSectionsService],
})
export class TestsModule {}
