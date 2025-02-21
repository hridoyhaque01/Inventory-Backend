import { CusomerRole } from 'src/config';

interface ICreateCustomer {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  role?: CusomerRole;
}

interface IUpdateCustomer {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  role?: CusomerRole;
}

interface ICustomerPayment {
  amount?: number;
  payment_date?: string;
}

export type { ICreateCustomer, ICustomerPayment, IUpdateCustomer };
