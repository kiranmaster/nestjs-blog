import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from 'generated/prisma/client';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: any = 'Internal server error';
    let type = 'INTERNAL_ERROR';
    const success = false;

    // ==============================
    // 1. HTTP EXCEPTIONS
    // ==============================
    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const res = exception.getResponse();

      message = typeof res === 'string' ? res : (res as any).message || res;

      type = (res as any)?.error || 'HTTP_EXCEPTION';
    }

    // ==============================
    // 2. PRISMA KNOWN ERRORS
    // ==============================
    else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          status = HttpStatus.CONFLICT;
          message = 'Duplicate field value';
          type = 'DUPLICATE';
          break;

        case 'P2025':
          status = HttpStatus.NOT_FOUND;
          message = 'Record not found';
          type = 'NOT_FOUND';
          break;

        case 'P2003':
          status = HttpStatus.BAD_REQUEST;
          message = 'Invalid reference';
          type = 'INVALID_REFERENCE';
          break;

        default:
          status = HttpStatus.BAD_REQUEST;
          message = 'Database error';
          type = 'DATABASE_ERROR';
      }
    }

    // ==============================
    // 3. PRISMA VALIDATION ERROR
    // ==============================
    else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Invalid Prisma query';
      type = 'VALIDATION_ERROR';
    }

    // ==============================
    // 4. UNKNOWN ERRORS
    // ==============================
    else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Something went wrong';
      type = 'INTERNAL_ERROR';

      this.logger.error('Unexpected error', (exception as any)?.stack);
    }

    // ==============================
    // LOGGING
    // ==============================
    this.logger.warn(`${request.method} ${request.url} → ${status}`);

    // ==============================
    // FINAL RESPONSE FORMAT
    // ==============================
    response.status(status).json({
      success,
      statusCode: status,
      error: {
        message,
        type,
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    });
  }
}
