import {
  Body,
  Controller,
  HttpStatus,
  ParseFilePipeBuilder,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import 'multer'; // load type augmentation cho Express.Multer.File
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { MediaService } from './media.service';
import { MediaDto } from './dto/media.dto';
import { UploadMediaDto } from './dto/upload-media.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ApiSuccessResponse } from 'src/common/decorators/api-response.decorator';
import type { AppUser } from 'src/common/types/app-user.type';

@ApiTags('media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadMediaDto })
  @ApiOperation({ summary: 'Upload file lên Cloudinary, trả về Media record' })
  @ApiSuccessResponse(MediaDto, { status: HttpStatus.CREATED })
  upload(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({ maxSize: 25 * 1024 * 1024 })
        .build({ fileIsRequired: true }),
    )
    file: Express.Multer.File,
    @Body() dto: UploadMediaDto,
    @CurrentUser() user: AppUser,
  ) {
    return this.mediaService.upload(file, {
      type: dto.type,
      folder: dto.folder,
      uploadedById: user.id,
    });
  }
}
