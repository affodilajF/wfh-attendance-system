import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from './error-codes';

export interface FieldError {
  field: string;
  message: string;
}

export class AppException extends HttpException {
  constructor(
    status: HttpStatus | number,
    public readonly code: ErrorCode,
    message: string,
    public readonly errors?: FieldError[],
  ) {
    super({ statusCode: status, code, message, errors }, status);
  }
}