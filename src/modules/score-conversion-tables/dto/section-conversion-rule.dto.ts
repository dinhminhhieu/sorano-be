import { ApiProperty } from '@nestjs/swagger';

export class SectionConversionRuleDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  tableId: string;

  @ApiProperty({ example: 39 })
  rawMin: number;

  @ApiProperty({ example: 40 })
  rawMax: number;

  @ApiProperty({ example: '9.0' })
  resultValue: string;

  @ApiProperty({ example: 0 })
  order: number;
}
