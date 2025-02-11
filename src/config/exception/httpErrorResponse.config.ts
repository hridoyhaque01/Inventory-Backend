import { HttpException, HttpStatus } from '@nestjs/common';

class HttpErrorResponse extends HttpException {
  constructor(message: string, status?: HttpStatus, data: any = null) {
    super(
      {
        message: message || 'An error occurred',
        data: data || null,
        status: status || HttpStatus.INTERNAL_SERVER_ERROR,
      },
      status || HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

export default HttpErrorResponse;
