import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SectionResultType } from '@prisma/client';
import { RefDto } from 'src/common/dto/reference.dto';

export class SectionConversionTableDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({ enum: SectionResultType, enumName: 'SectionResultType' })
  resultType: SectionResultType;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  skillId: string | null;
  @ApiPropertyOptional({ type: RefDto, nullable: true })
  skill: RefDto | null;

  @ApiProperty()
  status: boolean;

  @ApiProperty()
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
