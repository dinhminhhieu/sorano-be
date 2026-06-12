import { ApiProperty } from '@nestjs/swagger';
import { TestAttemptDto } from './test-attempt.dto';

/**
 * Kết quả 1 section trong 1 lượt thi (snapshot tại submit/chấm).
 */
export class TestSectionResultDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  testSectionId: string;

  @ApiProperty({
    example: 450,
    description: 'Điểm section (đã quy đổi với AUTO; điểm rubric với tự luận)',
  })
  score: number;

  @ApiProperty({ example: 495 })
  maxScore: number;

  @ApiProperty({ example: 90 })
  correctCount: number;

  @ApiProperty({ example: 100 })
  totalCount: number;

  @ApiProperty({ example: 0 })
  timeSpent: number;
}

/**
 * Kết quả 1 lượt thi: attempt + kết quả từng section.
 * Lưu ý: nếu test có section RUBRIC_BASED, `attempt.status` = SUBMITTED cho tới
 * khi mọi bài tự luận được chấm (primary GradingSession) → khi đó tự lên GRADED.
 */
export class TestAttemptResultDto {
  @ApiProperty({ type: TestAttemptDto })
  attempt: TestAttemptDto;

  @ApiProperty({ type: [TestSectionResultDto] })
  sectionResults: TestSectionResultDto[];
}
