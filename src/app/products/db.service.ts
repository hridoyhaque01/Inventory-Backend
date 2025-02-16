import { Injectable } from '@nestjs/common';
import { ErrorResponse, PrismaService, RedisService } from 'src/config';
import { getPurchaseType } from 'src/utils';
import {
  ICreateProduct,
  IPurchaseProduct,
  IUpdateProduct,
} from './products.types';

@Injectable()
export class DbService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getAllProducts() {
    const products = await this.redis.get('products:all');
    if (products) {
      return JSON.parse(products);
    }
    const dbProducts = await this.db.product.findMany({
      include: {
        stocks: true,
      },
    });
    this.redis.set('products:all', JSON.stringify(dbProducts), 3600);
    return dbProducts;
  }

  async createProduct(data: ICreateProduct, user_id: string) {
    const product = await this.db.product.findFirst({
      where: {
        product_code: data.product_code,
      },
    });
    if (product) {
      throw new ErrorResponse('Product already exists', 400);
    }

    // relationship with user and create product
    const createdProduct = await this.db.product.create({
      data: {
        ...data,
        user: { connect: { id: user_id } },
      },
    });
    this.redis.delete('products:all');
    this.redis.delete('dealers:all');
    return createdProduct;
  }

  async updateProduct(productId: string, data: IUpdateProduct) {
    const product = await this.db.product.findFirst({
      where: {
        id: productId,
      },
    });
    if (!product) {
      throw new ErrorResponse('Product not found', 404);
    }

    const updatedProduct = await this.db.product.update({
      where: {
        id: productId,
      },
      data: {
        ...data,
      },
    });
    this.redis.delete('products:all');
    return updatedProduct;
  }

  async purchaseProduct(data: IPurchaseProduct) {
    return await this.db.$transaction(async (prisma) => {
      const product = await prisma.product.findFirst({
        where: { id: data.product_id },
      });
      if (!product) throw new ErrorResponse('Product not found', 404);

      const dealer = await prisma.dealer.findFirst({
        where: { id: data.dealer_id },
      });
      if (!dealer) throw new ErrorResponse('Dealer not found', 404);

      let initStock;
      if (data?.stock_id) {
        const stock = await prisma.stock.findFirst({
          where: { id: data.stock_id },
        });
        if (!stock) throw new ErrorResponse('Stock not found', 404);

        initStock = await prisma.stock.update({
          where: { id: data.stock_id },
          data: {
            price: data.price,
            quantity: stock.quantity + data.quantity,
            quantity_left: stock.quantity_left + data.quantity,
            warranty_date: data.warranty_date || null,
            guarantee_date: data.guaranty_date || null,
            warranty_duration: data.warranty_duration || 'N/A',
            guarantee_duration: data.guaranty_duration || 'N/A',
          },
        });
      } else {
        initStock = await prisma.stock.create({
          data: {
            product: { connect: { id: data.product_id } },
            price: data.price,
            quantity: data.quantity,
            quantity_left: data.quantity,
            warranty_date: data.warranty_date || null,
            guarantee_date: data.guaranty_date || null,
            warranty_duration: data.warranty_duration || 'N/A',
            guarantee_duration: data.guaranty_duration || 'N/A',
          },
        });
      }

      const type = getPurchaseType(
        Number(data?.due_amount),
        Number(data?.total_amount),
      );

      const history = await prisma.productHistory.create({
        data: {
          product: { connect: { id: data.product_id } },
          dealer: { connect: { id: data.dealer_id } },
          stock: { connect: { id: initStock.id } },
          quantity: data.quantity,
          price: data.price,
          total_amount: data.total_amount,
          paid_amount: data.paid_amount,
          due_amount: data.due_amount,
          purchase_date: data.purchase_date,
          type,
        },
      });

      await prisma.dealer.update({
        where: { id: data.dealer_id },
        data: {
          due_amount: Number(dealer.due_amount) + Number(data.due_amount),
          total_amount: Number(dealer.total_amount) + Number(data.total_amount),
          paid_amount: Number(dealer.paid_amount) + Number(data.paid_amount),
        },
      });

      await prisma.product.update({
        where: { id: data.product_id },
        data: {
          quantity: product.quantity + data.quantity,
          stocks: { connect: { id: initStock.id } },
          product_history: { connect: { id: history.id } },
        },
      });

      this.redis.delete('products:all');
      return history;
    });
  }

  async purchaseHistory() {
    const history = await this.db.productHistory.findMany({
      include: {
        dealer: true,
        product: true,
        stock: true,
      },
    });
    return history;
  }

  async findProductPurchaseHistory(productId: string) {
    const history = await this.db.productHistory.findMany({
      where: {
        product_id: productId,
      },
      include: {
        dealer: true,
        product: true,
        stock: true,
      },
    });
    return history;
  }

  async updatePurchaseHistory(historyId: string, data: IPurchaseProduct) {
    return await this.db.$transaction(async (prisma) => {
      const history = await prisma.productHistory.findUnique({
        where: { id: historyId },
        include: { dealer: true, product: true, stock: true },
      });

      if (!history) {
        throw new ErrorResponse('History not found', 404);
      }

      const dealer = await prisma.dealer.findUnique({
        where: { id: data.dealer_id },
      });
      if (!dealer) {
        throw new ErrorResponse('Dealer not found', 404);
      }

      const product = await prisma.product.findUnique({
        where: { id: data.product_id },
      });
      if (!product) {
        throw new ErrorResponse('Product not found', 404);
      }

      // Revert previous dealer financials
      await prisma.dealer.update({
        where: { id: history.dealer_id },
        data: {
          due_amount: { decrement: history.due_amount },
          total_amount: { decrement: history.total_amount },
          paid_amount: { decrement: history.paid_amount },
        },
      });

      // Revert previous product and stock quantities
      await prisma.product.update({
        where: { id: history.product_id },
        data: { quantity: { decrement: history.quantity } },
      });

      await prisma.stock.update({
        where: { id: history.stock_id },
        data: {
          quantity: { decrement: history.quantity },
          quantity_left: { decrement: history.quantity },
        },
      });

      // Handle stock update or creation
      let updatedStock;
      if (data?.stock_id) {
        const stock = await prisma.stock.findUnique({
          where: { id: data.stock_id },
        });
        if (!stock) {
          throw new ErrorResponse('Stock not found', 404);
        }

        updatedStock = await prisma.stock.update({
          where: { id: data.stock_id },
          data: {
            price: data.price,
            quantity: { increment: data.quantity },
            quantity_left: { increment: data.quantity },
            warranty_date: data.warranty_date || null,
            guarantee_date: data.guaranty_date || null,
            warranty_duration: data.warranty_duration || 'N/A',
            guarantee_duration: data.guaranty_duration || 'N/A',
          },
        });
      } else {
        updatedStock = await prisma.stock.create({
          data: {
            product: { connect: { id: data.product_id } },
            price: data.price,
            quantity: data.quantity,
            quantity_left: data.quantity,
            warranty_date: data.warranty_date || null,
            guarantee_date: data.guaranty_date || null,
            warranty_duration: data.warranty_duration || 'N/A',
            guarantee_duration: data.guaranty_duration || 'N/A',
          },
        });
      }

      const type = getPurchaseType(
        Number(data?.due_amount),
        Number(data?.total_amount),
      );
      // Update product history
      const updatedHistory = await prisma.productHistory.update({
        where: { id: historyId },
        data: {
          product: { connect: { id: data.product_id } },
          dealer: { connect: { id: data.dealer_id } },
          stock: { connect: { id: updatedStock.id } },
          quantity: data.quantity,
          price: data.price,
          total_amount: data.total_amount,
          paid_amount: data.paid_amount,
          due_amount: data.due_amount,
          purchase_date: data.purchase_date,
          type,
        },
      });

      // Update dealer financials with new values
      await prisma.dealer.update({
        where: { id: data.dealer_id },
        data: {
          due_amount: { increment: data.due_amount },
          total_amount: { increment: data.total_amount },
          paid_amount: { increment: data.paid_amount },
        },
      });

      // Update product with new stock and history connections
      await prisma.product.update({
        where: { id: data.product_id },
        data: {
          quantity: { increment: data.quantity },
          stocks: { connect: { id: updatedStock.id } },
          product_history: { connect: { id: updatedHistory.id } },
        },
      });
      this.redis.delete('products:all');
      this.redis.delete('dealers:all');
      return updatedHistory;
    });
  }
}
