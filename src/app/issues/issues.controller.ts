import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import AuthGuard from 'src/middlewares/auth.guard';
import { IssuesService } from './issues.service';

@Controller('issues')
export class IssuesController {
  constructor(private readonly service: IssuesService) {}

  @UseGuards(AuthGuard)
  @Get('/all')
  async all(@Res() res: Response) {
    const issues = await this.service.get();
    if (issues.length === 0) {
      return res.status(HttpStatus.NOT_FOUND).json({
        message: 'No issues found',
        data: null,
        status: HttpStatus.NOT_FOUND,
      });
    }
    return res.status(HttpStatus.OK).json({
      message: 'Issues found',
      data: issues,
      status: HttpStatus.OK,
    });
  }

  @UseGuards(AuthGuard)
  @Post('/create')
  async create(@Body('data') data: string, @Res() res: Response) {
    const issue = await this.service.create(data);
    return res.status(HttpStatus.CREATED).json({
      message: 'Issue created',
      data: issue,
      status: HttpStatus.CREATED,
    });
  }

  @UseGuards(AuthGuard)
  @Patch('/update/:issueId')
  async update(
    @Param('issueId') issueId: string,
    @Body('data') data: string,
    @Res() res: Response,
  ) {
    const issue = await this.service.update(issueId, data);
    return res.status(HttpStatus.OK).json({
      message: 'Issue updated',
      data: issue,
      status: HttpStatus.OK,
    });
  }
}
