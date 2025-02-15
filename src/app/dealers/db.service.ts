import { Injectable } from '@nestjs/common';
import { PrismaService, RedisService } from 'src/config';
import { ICreateDealer, IUpdateDealer } from './dealers.types';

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
}
