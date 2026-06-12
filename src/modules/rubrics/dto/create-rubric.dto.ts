import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ApplicableSkill } from '@prisma/client';

export class CreateRubricDto {
  @ApiProperty({ example: 'IELTS Writing Task 2' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    enum: ApplicableSkill,
    enumName: 'ApplicableSkill',
    example: ApplicableSkill.WRITING,
  })
  @IsEnum(ApplicableSkill)
  applicableSkill: ApplicableSkill;
}
