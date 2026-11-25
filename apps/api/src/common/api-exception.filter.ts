import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger
} from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const reply = host.switchToHttp().getResponse<Response>();
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const response = exception instanceof HttpException ? exception.getResponse() : undefined;

    if (!(exception instanceof HttpException)) {
      this.logger.error('Unhandled API error', exception instanceof Error ? exception.stack : String(exception));
    }

    if (typeof response === 'object' && response !== null && 'error' in response) {
      reply.status(status).json(response);
      return;
    }

    const rawMessage = typeof response === 'string'
      ? response
      : typeof response === 'object' && response !== null && 'message' in response
        ? (response as { message: string | string[] }).message
        : undefined;
    const message = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;

    reply.status(status).json({
      error: message ?? (status === 500 ? 'Internal server error' : 'Request failed')
    });
  }
}
