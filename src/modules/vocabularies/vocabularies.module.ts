import { Module } from '@nestjs/common';
import { VocabulariesController } from './vocabularies.controller';
import { VocabulariesAdminController } from './vocabularies.admin.controller';
import { VocabulariesService } from './vocabularies.service';
import { DictionaryService } from './services/dictionary.service';
import { TranslationService } from './services/translation.service';

@Module({
  controllers: [VocabulariesController, VocabulariesAdminController],
  providers: [VocabulariesService, DictionaryService, TranslationService],
  exports: [VocabulariesService],
})
export class VocabulariesModule {}
