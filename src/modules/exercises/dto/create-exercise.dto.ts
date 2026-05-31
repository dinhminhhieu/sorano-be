import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { SkillType } from '@prisma/client';

export class CreateExerciseDto {
  @ApiProperty({ example: 'Reading comprehension - A trip to London' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiPropertyOptional({ example: 'Bài tập đọc hiểu' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Đọc kỹ đoạn văn và chọn đáp án đúng' })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({
    enum: SkillType,
    enumName: 'SkillType',
    default: SkillType.MIXED,
  })
  @IsOptional()
  @IsEnum(SkillType)
  skill?: SkillType;

  @ApiPropertyOptional({ example: 600, description: 'Giây' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  timeLimit?: number;

  @ApiPropertyOptional({ example: 70, default: 70, description: '0-100' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  passingScore?: number;

  @ApiPropertyOptional({ example: 15, default: 15 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  xpReward?: number;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  shuffleQuestions?: boolean;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ format: 'uuid', description: 'Gắn vào Lesson' })
  @IsOptional()
  @IsUUID()
  lessonId?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'Gắn vào GrammarLesson' })
  @IsOptional()
  @IsUUID()
  grammarLessonId?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Gắn vào ReadingPassage',
  })
  @IsOptional()
  @IsUUID()
  readingPassageId?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Gắn vào ListeningTrack',
  })
  @IsOptional()
  @IsUUID()
  listeningTrackId?: string;
}
