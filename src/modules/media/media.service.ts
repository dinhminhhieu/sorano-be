import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MediaType, Prisma } from '@prisma/client';
import { UploadApiResponse } from 'cloudinary';
import 'multer'; // load type augmentation cho Express.Multer.File
import { Readable } from 'stream';
import { PrismaService } from '../../prisma/prisma.service';
import { CLOUDINARY } from './cloudinary.provider';
import type { CloudinaryClient } from './cloudinary.provider';

// Giới hạn kích thước file: 25MB
const MAX_FILE_SIZE = 25 * 1024 * 1024;

const MIME_TO_TYPE: Array<[RegExp, MediaType]> = [
  [/^image\//, MediaType.IMAGE],
  [/^audio\//, MediaType.AUDIO],
  [/^video\//, MediaType.VIDEO],
  [/^application\/(pdf|msword|vnd\.)/, MediaType.DOCUMENT],
  [/^text\/(vtt|srt)/, MediaType.SUBTITLE],
];

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Inject(CLOUDINARY) private readonly cloudinary: CloudinaryClient,
  ) {}

  async upload(
    file: Express.Multer.File,
    options: {
      type?: MediaType;
      folder?: string;
      uploadedById?: string;
    } = {},
  ) {
    if (!file) {
      throw new BadRequestException('Thiếu file');
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File quá lớn (tối đa ${MAX_FILE_SIZE / 1024 / 1024}MB)`,
      );
    }

    const mediaType = options.type ?? this.inferMediaType(file.mimetype);
    const baseFolder = this.config.get<string>('CLOUDINARY_FOLDER') ?? 'sorano';
    const folder = options.folder
      ? `${baseFolder}/${options.folder}`
      : baseFolder;

    const result = await this.uploadToCloudinary(file, mediaType, folder);

    return this.prisma.media.create({
      data: {
        url: result.secure_url,
        thumbnailUrl: this.deriveThumbnailUrl(result),
        type: mediaType,
        filename: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        width: result.width ?? null,
        height: result.height ?? null,
        duration: result.duration ? Math.round(result.duration) : null,
        storage: 'cloudinary',
        bucket: baseFolder,
        path: result.public_id,
        metadata: {
          format: result.format,
          resourceType: result.resource_type,
        } as Prisma.InputJsonValue,
        uploadedById: options.uploadedById,
      },
    });
  }

  private inferMediaType(mimetype: string): MediaType {
    for (const [regex, type] of MIME_TO_TYPE) {
      if (regex.test(mimetype)) return type;
    }
    return MediaType.DOCUMENT;
  }

  private cloudinaryResourceType(
    type: MediaType,
  ): 'image' | 'video' | 'raw' {
    if (type === MediaType.IMAGE) return 'image';
    if (type === MediaType.VIDEO || type === MediaType.AUDIO) return 'video';
    return 'raw';
  }

  private deriveThumbnailUrl(result: UploadApiResponse): string | null {
    if (result.resource_type === 'image') {
      // Cloudinary auto-transform: width=300, crop=fill
      return result.secure_url.replace(
        '/upload/',
        '/upload/w_300,h_300,c_fill,q_auto,f_auto/',
      );
    }
    return null;
  }

  private uploadToCloudinary(
    file: Express.Multer.File,
    type: MediaType,
    folder: string,
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = this.cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: this.cloudinaryResourceType(type),
        },
        (err, res) => {
          if (err || !res) {
            this.logger.error('Cloudinary upload failed', err);
            return reject(
              new InternalServerErrorException(
                'Upload thất bại, vui lòng thử lại',
              ),
            );
          }
          resolve(res);
        },
      );
      Readable.from(file.buffer).pipe(stream);
    });
  }
}
