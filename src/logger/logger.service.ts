import { Injectable } from '@nestjs/common';
import {
  createLogger,
  Logger as WinstonLogger,
  format,
  transports,
} from 'winston';

const { combine, timestamp, errors, json, prettyPrint } = format;

@Injectable()
export class LoggerService {
  private readonly logger: WinstonLogger;

  constructor() {
    this.logger = createLogger({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        process.env.NODE_ENV === 'production' ? json() : prettyPrint(),
      ),
      transports: [
        new transports.Console(),
        new transports.File({
          filename: 'logs/error.log',
          level: 'error',
          maxsize: 10 * 1024 * 1024,
          maxFiles: 5,
        }),
        new transports.File({
          filename: 'logs/combined.log',
          maxsize: 10 * 1024 * 1024,
          maxFiles: 10,
        }),
      ],
    });
  }

  log(message: string, context?: unknown) {
    this.logger.info(message, { context });
  }

  error(message: string, error?: unknown, context?: unknown) {
    this.logger.error(message, { error, context });
  }

  warn(message: string, context?: unknown) {
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: unknown) {
    this.logger.debug(message, { context });
  }

  audit(userId: string, action: string, meta?: Record<string, unknown>) {
    this.logger.info('AUDIT', {
      userId,
      action,
      timestamp: new Date().toISOString(),
      ...meta,
    });
  }
}
