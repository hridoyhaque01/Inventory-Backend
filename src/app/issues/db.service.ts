import { HttpStatus, Injectable } from '@nestjs/common';
import {
  ErrorResponse,
  IssueStatus,
  IssueType,
  loggerConfig,
  PrismaService,
  RedisService,
} from 'src/config';
import { ICreateIssue, IUpdateIssue } from './issues.types';

@Injectable()
export class DbService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getIssues() {
    const issues = await this.redis.get('issues:all');
    if (issues) {
      return JSON.parse(issues);
    }
    const allIssues = await this.db.issues.findMany({
      include: {
        sale: {
          include: {
            customer: true,
          },
        },
      },
    });
    this.redis.set('issues:all', JSON.stringify(allIssues));
    return allIssues;
  }

  async createIssue(data: ICreateIssue) {
    const [order] = await Promise.all([
      this.db.saleOrders.findUnique({ where: { id: data.order_id } }),
    ]);

    if (!order) {
      throw new ErrorResponse('Order found', HttpStatus.NOT_FOUND);
    }

    const stock = await this.db.stock.findUnique({
      where: { id: order.stock_id },
    });

    if (!stock) {
      throw new ErrorResponse('Stock not found', HttpStatus.NOT_FOUND);
    }

    if (data.quantity > order.quantity) {
      throw new ErrorResponse('Invalid quantity', HttpStatus.BAD_REQUEST);
    }

    const status =
      data.issue_type === IssueType.warenty
        ? data.status
        : data.quantity > stock.quantity_left
          ? IssueStatus.hold
          : data.status;

    const issue = await this.db.issues.create({
      data: {
        order: { connect: { id: data.order_id } },
        sale: { connect: { id: order.sales_id } },
        quantity: data.quantity,
        reason: data.reason,
        status,
        issue_type: data.issue_type,
        issue_date: data.issue_date,
      },
    });

    if (
      data.issue_type === IssueType.guarantee &&
      data.quantity <= stock.quantity_left
    ) {
      await this.db.stock.update({
        where: { id: order.stock_id },
        data: { quantity_left: stock.quantity_left - data.quantity },
      });
    }

    this.redis.delete('stock:all');
    this.redis.delete('issues:all');

    return issue;
  }

  async updateIssue(issueId: string, data: IUpdateIssue) {
    const issue = await this.db.issues.findUnique({
      where: { id: issueId },
      include: { order: true },
    });

    if (!issue) {
      throw new ErrorResponse('Issue not found', HttpStatus.NOT_FOUND);
    }

    if (
      issue.status === IssueStatus.resolved &&
      data.status === IssueStatus.resolved
    ) {
      throw new ErrorResponse('Issue already resolved', HttpStatus.BAD_REQUEST);
    }

    const updatedIssue = await this.db.issues.update({
      where: { id: issueId },
      data: { status: data.status },
    });

    loggerConfig.info('Issue updated ' + data.status);

    if (
      data.status === IssueStatus.resolved &&
      issue.issue_type === IssueType.guarantee
    ) {
      const stock = await this.db.stock.findUnique({
        where: { id: issue.order.stock_id },
      });

      if (!stock) {
        throw new ErrorResponse('Stock not found', HttpStatus.NOT_FOUND);
      }

      let quantity_left = stock.quantity_left;

      if (issue.status === IssueStatus.hold) {
        quantity_left -= issue.quantity;
      } else {
        quantity_left += issue.quantity;
      }

      await this.db.stock.update({
        where: { id: stock.id },
        data: { quantity_left },
      });
    }

    this.redis.delete('stock:all');
    this.redis.delete('issues:all');
    return updatedIssue;
  }
}
