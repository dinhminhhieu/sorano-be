import { IsInt, IsOptional, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * Cập nhật tiến độ trong lúc học (vd: video lesson).
 * `timeSpent` được CỘNG DỒN vào tổng; `lastPosition` ghi đè vị trí hiện tại.
 */
export class UpdateLessonProgressDto {
  @ApiPropertyOptional({
    example: 30,
    description: 'Số giây học thêm lần này (cộng dồn vào timeSpent)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeSpent?: number;

  @ApiPropertyOptional({
    example: 125,
    description: 'Vị trí phát video hiện tại (giây)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  lastPosition?: number;
}
