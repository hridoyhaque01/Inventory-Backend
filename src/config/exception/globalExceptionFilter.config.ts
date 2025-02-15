import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { Response } from 'express';
import { errorCodes, loggerConfig } from '..';

@Catch()
class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    loggerConfig.error(`Error: ${exception}`);

    const errorResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    let errorMessage = 'An unexpected error occurred';
    loggerConfig.error(`errorResponse: ${JSON.stringify(errorResponse)}`);
    if (
      errorResponse['message'] &&
      errorResponse['message']['name'] === 'PrismaClientKnownRequestError'
    ) {
      const target = errorResponse['message']['meta']?.target?.[0];
      const code = errorResponse['message']['code'];
      errorMessage = errorCodes[code] || target || errorMessage;
    } else if (Array.isArray(errorResponse)) {
      errorMessage = this.extractValidationMessages(errorResponse);
    } else if (
      typeof errorResponse === 'object' &&
      errorResponse !== null &&
      'message' in errorResponse
    ) {
      const message = (errorResponse as any).message;
      errorMessage = Array.isArray(message)
        ? this.extractValidationMessages(message)
        : message || errorMessage;
    } else if (typeof errorResponse === 'string') {
      errorMessage = errorResponse;
    }

    loggerConfig.error(`Error message: ${errorMessage}`);
    loggerConfig.error(`Error message str: ${JSON.stringify(errorMessage)}`);

    response.status(status).json({
      status,
      message: errorMessage,
      data: null,
    });
  }

  private extractValidationMessages(errors: ValidationError[]): string {
    const messages: string[] = [];

    const collectMessages = (validationErrors: ValidationError[]) => {
      validationErrors.forEach((error) => {
        if (error.constraints) {
          messages.push(...Object.values(error.constraints));
        }
        if (error.children && error.children.length) {
          collectMessages(error.children);
        }
      });
    };

    collectMessages(errors);
    return messages.length ? messages[0] : 'Validation failed';
  }
}

export default GlobalExceptionFilter;
