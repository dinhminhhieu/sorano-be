import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProgressStatus } from '@prisma/client';
import { RefDto } from 'src/common/dto/reference.dto';

/**
 * Tóm tắt course đính kèm trong response enrollment (list của user).
 */
export class EnrollmentCourseSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'English for Beginners' })
  title: string;

  @ApiProperty({ example: 'english-for-beginners' })
  slug: string;

  @ApiPropertyOptional({ nullable: true })
  thumbnailUrl: string | null;

  @ApiPropertyOptional({ type: RefDto, nullable: true })
  skill: RefDto | null;

  @ApiProperty({ example: 12 })
  totalLessons: number;
}

/**
 * Response shape của CourseEnrollment. Khớp với Prisma model `CourseEnrollment`.
 */
export class EnrollmentDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ format: 'uuid' })
  courseId: string;

  @ApiProperty({
    enum: ProgressStatus,
    enumName: 'ProgressStatus',
    example: ProgressStatus.IN_PROGRESS,
  })
  status: ProgressStatus;

  @ApiProperty({ example: 35.5, description: '% hoàn thành (0-100)' })
  progress: number;

  @ApiProperty({ format: 'date-time' })
  enrolledAt: Date;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  startedAt: Date | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  completedAt: Date | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  expiresAt: Date | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  lastAccessedAt: Date | null;

  @ApiPropertyOptional({ nullable: true })
  certificateUrl: string | null;

  @ApiPropertyOptional({ type: () => EnrollmentCourseSummaryDto })
  course?: EnrollmentCourseSummaryDto;
}
