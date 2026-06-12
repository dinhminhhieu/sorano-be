import { Module } from '@nestjs/common';
import { GrammarProgressController } from './grammar-progress.controller';
import { GrammarProgressService } from './grammar-progress.service';

@Module({
  controllers: [GrammarProgressController],
  providers: [GrammarProgressService],
  exports: [GrammarProgressService],
})
export class GrammarProgressModule {}
