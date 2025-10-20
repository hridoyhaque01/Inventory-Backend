import { HttpStatus, Injectable } from '@nestjs/common';
import {
  ErrorResponse,
  loggerConfig,
  PrismaService,
  PurchaseType,
  RedisService,
} from 'src/config';
import {
  ICreateCustomer,
  ICustomerPayment,
  IUpdateCustomer,
} from './customers.types';

@Injectable()
export class DbService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getAllCustomers() {
    const customers = await this.redis.get('customers:all');
    if (customers) {
      return JSON.parse(customers);
    }
    const dbCustomers = await this.db.customer.findMany();
    this.redis.set('customers:all', JSON.stringify(dbCustomers), 3600);
    return dbCustomers;
  }

  async createCustomer(data: ICreateCustomer, user_id: string) {
    const customer = await this.db.customer.create({
      data: {
        ...data,
        store: {
          connect: {
            id: user_id,
          },
        },
      },
    });
    this.redis.delete('customers:all');
    return customer;
  }

  async updateCustomer(data: IUpdateCustomer, customerId: string) {
    const customer = await this.db.customer.update({
      where: {
        id: customerId,
      },
      data: {
        ...data,
      },
    });
    this.redis.delete('customers:all');
    return customer;
  }

  async payCustomer(customerId: string, data: ICustomerPayment) {
    // logic to pay customer
    return await this.db.$transaction(async (prisma) => {
      const customer = await prisma.customer.findFirst({
        where: {
          id: customerId,
        },
      });
      if (!customer) {
        throw new ErrorResponse('Customer not found', HttpStatus.NOT_FOUND);
      }
      const { due_amount } = customer;
      const { amount } = data;
      const type =
        amount > due_amount ? PurchaseType?.dueExtraPay : PurchaseType?.duePay;
      const paidAmount = Number(due_amount) - Number(amount);
      const extraAmount = Number(amount) - Number(due_amount);
      const totalAmount =
        type === PurchaseType?.dueExtraPay
          ? Number(customer.total_amount) + Number(extraAmount)
          : customer.total_amount;

      loggerConfig.info(`Pay customer totalAmount: ${totalAmount}`);
      await prisma.customer.update({
        where: {
          id: customerId,
        },
        data: {
          due_amount: paidAmount,
          paid_amount: Number(customer.paid_amount) + Number(amount),
          total_amount: totalAmount,
        },
      });
      const salesLength = await prisma.sales.count();
      const currentYear = new Date().getFullYear();
      const randomNumber = Math.floor(Math.random() * 1000);
      const invoiceNumber = `INV-${currentYear}-${salesLength}${randomNumber}`;
      await prisma.sales.create({
        data: {
          customer: {
            connect: {
              id: customerId,
            },
          },
          total_amount: totalAmount,
          paid_amount: amount,
          due_amount: paidAmount,
          type: type,
          invoice_no: invoiceNumber,
        },
      });
      this.redis.delete('customers:all');
      return {
        type,
        amount,
        currentDue: Number(due_amount) - Number(amount),
      };
    });
  }
}
