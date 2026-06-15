import { ApiProperty } from '@nestjs/swagger';

/**
 * Shape rút gọn của một bản ghi reference (Skill / LessonType) khi nhúng vào
 * response của model khác. Dùng cho FE hiển thị tên thay vì chỉ id.
 */
export class RefDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Nghe' })
  name: string;

  @ApiProperty({ example: 'listening' })
  slug: string;
}

/**
 * Như `RefDto` nhưng kèm `value` — dùng cho Difficulty (giá trị số để sort).
 */
export class DifficultyRefDto extends RefDto {
  @ApiProperty({ example: 3 })
  value: number;
}

/** Prisma `select` chuẩn để include ref Skill/LessonType. */
export const REF_SELECT = { id: true, name: true, slug: true } as const;

/** Prisma `select` chuẩn để include ref Difficulty (kèm value). */
export const DIFFICULTY_REF_SELECT = {
  id: true,
  name: true,
  slug: true,
  value: true,
} as const;
