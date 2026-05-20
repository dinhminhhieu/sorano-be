import { Module } from '@nestjs/common';
import { GrammarCategoriesController } from './grammar-categories.controller';
import { GrammarCategoriesAdminController } from './grammar-categories.admin.controller';
import { GrammarCategoriesService } from './grammar-categories.service';
import { GrammarLessonsController } from './grammar-lessons.controller';
import { GrammarLessonsAdminController } from './grammar-lessons.admin.controller';
import { GrammarLessonsService } from './grammar-lessons.service';

@Module({
  controllers: [
    GrammarCategoriesController,
    GrammarCategoriesAdminController,
    GrammarLessonsController,
    GrammarLessonsAdminController,
  ],
  providers: [GrammarCategoriesService, GrammarLessonsService],
  exports: [GrammarCategoriesService, GrammarLessonsService],
})
export class GrammarModule {}
