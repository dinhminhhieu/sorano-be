import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Allow,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { MediaType } from '@prisma/client';

/**
 * Body cho `POST /media/upload` (multipart/form-data).
 * File nằm ở field `file`; các field metadata khác đi kèm.
 */
export class UploadMediaDto {
  // @Allow() cần thiết vì ValidationPipe có `forbidNonWhitelisted: true` —
  // không có decorator nào thì class-validator sẽ reject field. File thực tế
  // được multer (FileInterceptor) extract trước, decorator này chỉ để pass
  // qua whitelist + cho Swagger biết shape.
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'File cần upload (image/audio/video/document)',
  })
  @Allow()
  file: any;

  @ApiPropertyOptional({
    enum: MediaType,
    enumName: 'MediaType',
    description:
      'Loại media. Nếu không truyền sẽ tự suy luận từ MIME type của file.',
  })
  @IsOptional()
  @IsEnum(MediaType)
  type?: MediaType;

  @ApiPropertyOptional({
    description: 'Subfolder trong Cloudinary (ghép vào sau CLOUDINARY_FOLDER)',
    example: 'avatars',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  folder?: string;
}
