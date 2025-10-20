import { HttpStatus, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validateOrReject } from 'class-validator';
import { ErrorResponse, loggerConfig } from 'src/config';
import { DbService } from './db.service';
import { CreateIssue, UpdateIssue } from './issues.dto';

@Injectable()
export class IssuesService {
  constructor(private readonly db: DbService) {}

  async get() {
    return await this.db.getIssues();
  }

  async create(data: string) {
    try {
      loggerConfig.info('IssuesService.create' + data);
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(CreateIssue, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const issue = await this.db.createIssue(formData);
      return issue;
    } catch (error) {
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }

  async update(issueId: string, data: string) {
    try {
      if (!data) {
        throw new ErrorResponse('data not found', HttpStatus.BAD_REQUEST);
      }
      const parsedData = JSON.parse(data);
      const formData = plainToClass(UpdateIssue, parsedData, {
        excludeExtraneousValues: true,
      });
      await validateOrReject(formData);
      const issue = await this.db.updateIssue(issueId, formData);
      return issue;
    } catch (error) {
      if (error instanceof ErrorResponse) {
        throw error;
      }
      throw new ErrorResponse(error, HttpStatus.BAD_REQUEST);
    }
  }
}
