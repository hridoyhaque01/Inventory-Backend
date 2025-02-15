import { Injectable } from '@nestjs/common';
import { ErrorResponse, PrismaService, RedisService } from 'src/config';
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
    const product = await this.db.product.findFirst({
      where: {
        id: data.product_id,
      },
    });
    const dealer = await this.db.dealer.findFirst({
      where: {
        id: data.dealer_id,
      },
    });
    if (!product) {
      throw new ErrorResponse('Product not found', 404);
    }

    if (!dealer) {
      throw new ErrorResponse('Dealer not found', 404);
    }

    let initStock: any;
    if (data?.stock_id) {
      const stock = await this.db.stock.findFirst({
        where: {
          id: data.stock_id,
        },
      });
      if (!stock) {
        throw new ErrorResponse('Stock not found', 404);
      }
      initStock = await this.db.stock.update({
        where: {
          id: data.stock_id,
        },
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
      initStock = await this.db.stock.create({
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

    // Now that `initStock` is defined, create `history`
    const history = await this.db.productHistory.create({
      data: {
        product: { connect: { id: data.product_id } },
        dealer: { connect: { id: data.dealer_id } },
        stock: { connect: { id: initStock.id } }, // No error here
        quantity: data.quantity,
        price: data.price,
        total_amount: data.total_amount,
        paid_amount: data.paid_amount,
        due_amount: data.due_amount,
        purchase_date: data.purchase_date,
      },
    });

    await this.db.dealer.update({
      where: { id: data.dealer_id },
      data: {
        due_amount: Number(dealer.due_amount) + Number(data.due_amount),
        total_amount: Number(dealer.total_amount) + Number(data.total_amount),
        paid_amount: Number(dealer.paid_amount) + Number(data.paid_amount),
      },
    });

    await this.db.product.update({
      where: {
        id: data.product_id,
      },
      data: {
        quantity: product.quantity + data.quantity,
        stocks: {
          connect: {
            id: initStock.id,
          },
        },
        product_history: {
          connect: {
            id: history.id,
          },
        },
      },
    });

    this.redis.delete('products:all');
    return history;
  }
}
