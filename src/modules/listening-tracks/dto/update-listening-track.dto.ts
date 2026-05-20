import { PartialType } from '@nestjs/swagger';
import { CreateListeningTrackDto } from './create-listening-track.dto';

export class UpdateListeningTrackDto extends PartialType(
  CreateListeningTrackDto,
) {}
