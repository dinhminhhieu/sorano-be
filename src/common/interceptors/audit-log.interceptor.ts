import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { AuditLogsService } from '../../modules/audit-logs/audit-logs.service';

// Chỉ ghi audit log cho các method thay đổi dữ liệu, bỏ GET để giảm tải DB.
const AUDITED_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();

    if (!AUDITED_METHODS.has(request.method)) {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: () => {
          const appUser = (request as any).appUser;
          if (!appUser) return;

          const response = context.switchToHttp().getResponse<Response>();
          this.auditLogsService.create({
            userId: appUser.id,
            action: this.resolveAction(request.method, request.url),
            method: request.method,
            endpoint: request.url,
            statusCode: response.statusCode,
            ipAddress: request.ip,
            userAgent: request.headers['user-agent'],
          });
        },
      }),
    );
  }

  private resolveAction(method: string, url: string): string {
    const map: Record<string, string> = {
      'POST /auth/login': 'LOGIN',
      'POST /auth/logout': 'LOGOUT',
      'POST /auth/register': 'REGISTER',
      'POST /auth/verify-otp': 'VERIFY_OTP',
      'POST /auth/resend-otp': 'RESEND_OTP',
      'POST /auth/refresh': 'REFRESH_TOKEN',
      'PATCH /users/me': 'UPDATE_PROFILE',
    };

    for (const [key, value] of Object.entries(map)) {
      const [m, u] = key.split(' ');
      if (method === m && url.includes(u)) return value;
    }

    return `${method}:${url}`;
  }
}
