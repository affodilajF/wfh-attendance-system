import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { AppException } from './app.exception';
import { ErrorCode } from './error-codes';

const DEFAULT_CODE: Record<number, ErrorCode> = {
  400: ErrorCode.VALIDATION_ERROR,
  401: ErrorCode.UNAUTHORIZED,
  403: ErrorCode.FORBIDDEN,
  404: ErrorCode.NOT_FOUND,
  413: ErrorCode.PAYLOAD_TOO_LARGE,
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof AppException) {
      return res.status(exception.getStatus()).json(exception.getResponse());
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      return res.status(status).json({
        statusCode: status,
        code: DEFAULT_CODE[status] ?? ErrorCode.ERROR,
        message: exception.message,
      });
    }

    this.logger.error(exception);
    return res.status(500).json({
      statusCode: 500,
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Terjadi kesalahan pada server',
    });
  }
}