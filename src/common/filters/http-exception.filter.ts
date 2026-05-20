import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorResponseDto } from '../dto/api-response.dto';

/**
 * Format mọi `HttpException` thành envelope `ApiErrorResponseDto`.
 * Exception khác (không phải HttpException) rơi vào default Nest handler.
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const raw = exception.getResponse();

    let message: string;
    let errors: string[] | null = null;

    if (typeof raw === 'string') {
      message = raw;
    } else {
      const r = raw as { message?: string | string[]; error?: string };
      if (Array.isArray(r.message)) {
        // class-validator trả về mảng — đẩy vào `errors`, `message` là tóm tắt
        errors = r.message;
        message = r.error ?? 'Validation failed';
      } else {
        message = r.message ?? exception.message ?? 'Lỗi không xác định';
      }
    }

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.url} → ${status} ${message}`,
        exception.stack,
      );
    }

    const body: ApiErrorResponseDto = {
      success: false,
      statusCode: status,
      message,
      errors,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(status).json(body);
  }
}
