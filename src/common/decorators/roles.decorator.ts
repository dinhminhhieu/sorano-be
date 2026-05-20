import { SetMetadata } from '@nestjs/common';
import { Role } from '../constants/roles.constant';

export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
