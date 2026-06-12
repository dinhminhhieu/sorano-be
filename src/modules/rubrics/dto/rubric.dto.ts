import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApplicableSkill } from '@prisma/client';

export class RubricDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({ enum: ApplicableSkill, enumName: 'ApplicableSkill' })
  applicableSkill: ApplicableSkill;

  @ApiProperty()
  status: boolean;

  @ApiProperty()
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
