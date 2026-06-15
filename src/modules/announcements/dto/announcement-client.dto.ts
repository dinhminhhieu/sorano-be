import { ApiProperty } from '@nestjs/swagger';
import { AnnouncementDto } from './announcement.dto';

/** Announcement cho client — thêm trạng thái `isRead` của user hiện tại. */
export class AnnouncementClientDto extends AnnouncementDto {
  @ApiProperty({ example: false, description: 'User hiện tại đã đọc hay chưa' })
  isRead: boolean;
}
