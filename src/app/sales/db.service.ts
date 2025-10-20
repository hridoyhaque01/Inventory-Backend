import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorResponse, PrismaService, RedisService } from 'src/config';
import { getPurchaseType } from 'src/utils';
import { ICreateSales } from './sales.types';

@Injectable()
export class DbService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getAllSales() {
    const sales = await this.redis.get('sales:all');
    if (sales) {
      return JSON.parse(sales);
    }
    const dbSales = await this.db.sales.findMany({
      include: {
        orders: true,
        customer: true,
      },
    });
    this.redis.set('sales:all', JSON.stringify(dbSales), 3600);
    return dbSales;
  }

  async createSale(data: ICreateSales) {
    return this.db.$transaction(async (prisma) => {
      const customer = await prisma.customer.findFirst({
        where: {
          id: data.customer_id,
        },
      });
      if (!customer) {
        throw new ErrorResponse('Customer not found', HttpStatus.NOT_FOUND);
      }
      const stockIds = data.orders.map((order) => order.stock_id);
      const validStocks = await prisma.stock.findMany({
        where: {
          id: { in: stockIds },
        },
        select: { id: true, quantity_left: true },
      });

      const validStockIds = new Set(validStocks.map((stock) => stock.id));
      const invalidStockIds = stockIds.filter((id) => !validStockIds.has(id));
      if (invalidStockIds.length > 0) {
        throw new ErrorResponse(
          `Invalid stock IDs: ${invalidStockIds.join(', ')}`,
          HttpStatus.BAD_REQUEST,
        );
      }
      const isStockAvailable = data.orders.every((order) => {
        const stock = validStocks.find((s) => s.id === order.stock_id);
        return stock?.quantity_left >= order.quantity;
      });

      if (!isStockAvailable) {
        throw new ErrorResponse(
          'Stock quantity is not available',
          HttpStatus.BAD_REQUEST,
        );
      }

      const salesLength = await prisma.sales.count();
      const currentYear = new Date().getFullYear();
      const randomNumber = Math.floor(Math.random() * 1000);
      const invoiceNumber = `INV-${currentYear}-${salesLength}${randomNumber}`;
      const type = getPurchaseType(
        Number(data?.due_amount),
        Number(data?.total_amount),
      );
      const sales = await prisma.sales.create({
        data: {
          total_amount: data?.total_amount,
          paid_amount: data?.paid_amount,
          due_amount: data?.due_amount,
          type: type,
          purchase_date: data?.purchase_date,
          invoice_no: invoiceNumber,
          orders: {
            create: data.orders.map((order) => ({
              stock_id: order.stock_id,
              price: order.price,
              quantity: order.quantity,
            })),
          },
          customer: {
            connect: {
              id: data.customer_id,
            },
          },
        },
      });
      await prisma.customer.update({
        where: {
          id: data.customer_id,
        },
        data: {
          due_amount: Number(customer?.due_amount) + Number(data.due_amount),
          paid_amount: Number(customer?.paid_amount) + Number(data.paid_amount),
          total_amount:
            Number(customer?.total_amount) + Number(data.total_amount),
        },
      });
      await Promise.all(
        data.orders.map((order) =>
          prisma.stock.update({
            where: { id: order.stock_id },
            data: {
              quantity_left: { decrement: Number(order.quantity) },
            },
          }),
        ),
      );
      // loggerConfig.info(
      //   `Sales created with invoice number: ${JSON.stringify(sales)}`,
      // );

      this.redis.delete('sales:all');
      this.redis.delete('customers:all');
      this.redis.delete('products:all');
      return sales;
    });
  }

  async removeSale(saleId: string) {
    return this.db.$transaction(async (prisma) => {
      const sale = await prisma.sales.findFirst({
        where: {
          id: saleId,
        },
        include: {
          orders: true,
        },
      });
      if (!sale) {
        throw new ErrorResponse('Sale not found', HttpStatus.NOT_FOUND);
      }

      await prisma.customer.update({
        where: {
          id: sale.customer_id,
        },
        data: {
          due_amount: Number(sale.due_amount) - Number(sale.due_amount),
          paid_amount: Number(sale.paid_amount) - Number(sale.paid_amount),
          total_amount: Number(sale.total_amount) - Number(sale.total_amount),
        },
      });
      await Promise.all(
        sale.orders.map((order) =>
          prisma.stock.update({
            where: { id: order.stock_id },
            data: {
              quantity_left: { increment: Number(order.quantity) },
            },
          }),
        ),
      );
      await prisma.sales.delete({
        where: {
          id: saleId,
        },
      });
      this.redis.delete('sales:all');
      this.redis.delete('customers:all');
      this.redis.delete('products:all');
      return;
    });
  }
}
