import { IssueStatus, IssueType } from 'src/config';

interface ICreateIssue {
  order_id: string;
  quantity: number;
  reason: string;
  status: IssueStatus;
  issue_type: IssueType;
  issue_date: string;
}

interface IUpdateIssue {
  status?: IssueStatus;
}

export type { ICreateIssue, IUpdateIssue };
