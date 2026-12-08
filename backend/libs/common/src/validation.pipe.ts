import { ValidationError, ValidationPipe } from '@nestjs/common';
import { AppException } from './app.exception';
import { ErrorCode } from './error-codes';

export function createValidationPipe() {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors: ValidationError[]) =>
      new AppException(
        400,
        ErrorCode.VALIDATION_ERROR,
        'Data yang dikirim tidak valid',
        errors.map((e) => ({
          field: e.property,
          message: Object.values(e.constraints ?? {})[0] ?? 'Tidak valid',
        })),
      ),
  });
}