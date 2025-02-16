import { HttpStatus, Injectable } from '@nestjs/common';
import {
  ErrorResponse,
  loggerConfig,
  PrismaService,
  PurchaseType,
  RedisService,
} from 'src/config';
import { ICreateDealer, IDealerPayment, IUpdateDealer } from './dealers.types';

@Injectable()
export class DbService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getAllDealers() {
    const dealers = await this.redis.get('dealers:all');
    if (dealers) {
      return JSON.parse(dealers);
    }
    const dbDealers = await this.db.dealer.findMany();
    this.redis.set('dealers:all', JSON.stringify(dbDealers), 3600);
    return dbDealers;
  }

  async createDealer(data: ICreateDealer, user_id: string) {
    const dealer = await this.db.dealer.create({
      data: {
        ...data,
        store: {
          connect: {
            id: user_id,
          },
        },
      },
    });
    this.redis.delete('dealers:all');
    return dealer;
  }

  async updateDealer(data: IUpdateDealer, dealerId: string) {
    const dealer = await this.db.dealer.update({
      where: {
        id: dealerId,
      },
      data: {
        ...data,
      },
    });
    this.redis.delete('dealers:all');
    return dealer;
  }

  async payDealer(dealerId: string, data: IDealerPayment) {
    // logic to pay dealer
    return await this.db.$transaction(async (prisma) => {
      const dealer = await prisma.dealer.findFirst({
        where: {
          id: dealerId,
        },
      });
      if (!dealer) {
        throw new ErrorResponse('Dealer not found', HttpStatus.NOT_FOUND);
      }
      const { due_amount } = dealer;
      const { amount } = data;
      const type =
        amount > due_amount ? PurchaseType?.dueExtraPay : PurchaseType?.duePay;
      const paidAmount = Number(due_amount) - Number(amount);
      const extraAmount = Number(amount) - Number(due_amount);
      const totalAmount =
        type === PurchaseType?.dueExtraPay
          ? Number(dealer.total_amount) + Number(extraAmount)
          : dealer.total_amount;

      loggerConfig.info(`Pay dealer totalAmount: ${totalAmount}`);
      await prisma.dealer.update({
        where: {
          id: dealerId,
        },
        data: {
          due_amount: paidAmount,
          paid_amount: Number(dealer.paid_amount) + Number(amount),
          total_amount: totalAmount,
        },
      });
      await prisma.productHistory.create({
        data: {
          product: undefined,
          dealer: { connect: { id: dealerId } },
          stock: undefined,
          quantity: 0,
          price: 0,
          total_amount: due_amount,
          paid_amount: amount,
          due_amount: Number(due_amount) - Number(amount),
          purchase_date: data.payment_date,
          type: type,
        },
      });
      this.redis.delete('dealers:all');
      return {
        type,
        amount,
        currentDue: Number(due_amount) - Number(amount),
      };
    });
  }
}
