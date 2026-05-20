import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UnitDto {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty({ format: 'uuid' }) courseId: string;
  @ApiProperty() title: string;
  @ApiPropertyOptional({ nullable: true }) description: string | null;
  @ApiPropertyOptional({ nullable: true }) imageUrl: string | null;
  @ApiProperty({ example: 0 }) order: number;
  @ApiProperty({ example: false }) isLocked: boolean;
  @ApiProperty({ example: true }) status: boolean;
  @ApiProperty({ example: false }) isDeleted: boolean;
  @ApiProperty({ format: 'date-time' }) createdAt: Date;
  @ApiProperty({ format: 'date-time' }) updatedAt: Date;
}
