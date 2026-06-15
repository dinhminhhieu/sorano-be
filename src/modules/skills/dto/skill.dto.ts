import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của Skill. Khớp với Prisma model `Skill`.
 */
export class SkillDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Nghe' })
  name: string;

  @ApiProperty({ example: 'listening' })
  slug: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
