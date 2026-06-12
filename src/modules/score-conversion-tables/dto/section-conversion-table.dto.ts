import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SectionResultType, SkillType } from '@prisma/client';

export class SectionConversionTableDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({ enum: SectionResultType, enumName: 'SectionResultType' })
  resultType: SectionResultType;

  @ApiPropertyOptional({
    enum: SkillType,
    enumName: 'SkillType',
    nullable: true,
  })
  skill: SkillType | null;

  @ApiProperty()
  status: boolean;

  @ApiProperty()
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
