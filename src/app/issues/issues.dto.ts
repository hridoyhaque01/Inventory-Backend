import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { IssueStatus, IssueType } from 'src/config';

export class CreateIssue {
  @IsNotEmpty({ message: 'Order ID is required' })
  @Expose()
  order_id: string;

  @IsNumber({}, { message: 'Quantity must be a number' })
  @IsNotEmpty({ message: 'Quantity is required' })
  @Expose()
  quantity: number;

  @IsNotEmpty({ message: 'Reason is required' })
  @Expose()
  reason: string;

  @IsEnum(IssueStatus, { message: 'Invalid issue status' })
  @IsNotEmpty({ message: 'Status is required' })
  @Expose()
  status: IssueStatus;

  @IsEnum(IssueType, { message: 'Invalid issue type' })
  @IsNotEmpty({ message: 'Issue type is required' })
  @Expose()
  issue_type: IssueType;

  @IsNotEmpty({ message: 'Issue date is required' })
  @Expose()
  issue_date: string;
}

export class UpdateIssue {
  @IsEnum(IssueStatus, { message: 'Invalid issue status' })
  @IsNotEmpty({ message: 'Status is required' })
  @Expose()
  status: IssueStatus;
}
