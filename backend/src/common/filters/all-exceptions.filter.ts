import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import type { ApiError } from '@codesyntra/shared';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  public catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? (exception.getResponse() as string | { message: string | string[] })
        : 'Internal server error';

    const errorMessage =
      typeof message === 'object' && 'message' in message
        ? Array.isArray(message.message)
          ? message.message.join(', ')
          : message.message
        : String(message);

    if (status >= 500) {
      this.logger.error('Unhandled exception', {
        status,
        path: request.url,
        method: request.method,
        error: exception instanceof Error ? exception.stack : String(exception),
      });
    }

    const body: ApiError = {
      statusCode: status,
      message: errorMessage,
      error: HttpStatus[status] ?? 'UNKNOWN',
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(status).json(body);
  }
}
