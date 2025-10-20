import { Injectable } from '@nestjs/common';
import {
  envConfig,
  ErrorResponse,
  loggerConfig,
  UploadService,
} from './config';

@Injectable()
export class AppService {
  constructor(private readonly uploadService: UploadService) {}

  async uploadFiles(
    files?: Express.Multer.File[],
    type?: string,
  ): Promise<string[] | string> {
    try {
      loggerConfig.info('get files ' + type);
      loggerConfig.info('get files ' + files);

      if (!files || !files.length) {
        throw new ErrorResponse('Files not found', 400);
      }
      const { host } = envConfig().server || {};
      const paths = await this.uploadService.saveImages(files, 'temp');
      if (type === 'single') {
        return host + '/' + paths[0];
      }
      const modifiedPaths = paths.map((path) => host + '/' + path);
      return modifiedPaths;
    } catch (error) {
      loggerConfig.error(`file upload error: ${error}`);
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, 400);
    }
  }
}
