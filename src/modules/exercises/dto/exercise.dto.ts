import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RefDto } from 'src/common/dto/reference.dto';

/**
 * Response shape của Exercise. Khớp với Prisma model `Exercise`.
 */
export class ExerciseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Reading comprehension - A trip to London' })
  title: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true })
  instructions: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  skillId: string | null;
  @ApiPropertyOptional({ type: RefDto, nullable: true })
  skill: RefDto | null;

  @ApiPropertyOptional({ nullable: true, example: 600, description: 'Giây' })
  timeLimit: number | null;

  @ApiProperty({ example: 70 })
  passingScore: number;

  @ApiProperty({ example: 15 })
  xpReward: number;

  @ApiProperty({ example: false })
  shuffleQuestions: boolean;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  lessonId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  grammarLessonId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  readingPassageId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  listeningTrackId: string | null;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
