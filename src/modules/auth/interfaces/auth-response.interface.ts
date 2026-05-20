import { Role } from 'src/common/constants/roles.constant';

export interface AuthResponse {
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  message?: string;
  emailVerified?: boolean;
  user?: {
    id: string;
    email: string;
    displayName: string | null;
    role: Role;
    avatarUrl: string | null;
  };
}
