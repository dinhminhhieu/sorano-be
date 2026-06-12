import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CompleteLessonDto {
  @ApiPropertyOptional({
    example: 80,
    description:
      'Điểm bài học nếu có (0-100). Bỏ trống cho lesson không chấm điểm.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  score?: number;

  @ApiPropertyOptional({
    example: 30,
    description: 'Số giây học thêm trước khi hoàn thành (cộng dồn)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeSpent?: number;
}
