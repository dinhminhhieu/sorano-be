import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của SpeakingPrompt. Khớp với Prisma model `SpeakingPrompt`.
 */
export class SpeakingPromptDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Introduce yourself' })
  title: string;

  @ApiProperty({ example: 'Please introduce yourself in 30 seconds.' })
  promptText: string;

  @ApiPropertyOptional({ nullable: true })
  translation: string | null;

  @ApiPropertyOptional({ nullable: true })
  sampleAudioUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  context: string | null;

  @ApiProperty({ example: 1, description: '1-5' })
  difficulty: number;

  @ApiProperty({ example: 60, description: 'Max duration (seconds)' })
  maxDuration: number;

  @ApiProperty({ example: 5, description: 'Min duration (seconds)' })
  minDuration: number;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
