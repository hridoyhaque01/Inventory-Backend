import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { jwtConfig, PrismaService, RedisService } from 'src/config';
import { DbService } from './db.service';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtConfig,
    }),
    BullModule.registerQueue({
      name: 'product-purchase-queue',
    }),
  ],
  controllers: [ProductsController],
  providers: [PrismaService, DbService, ProductsService, RedisService],
  exports: [],
})
export class ProductsModule {}
