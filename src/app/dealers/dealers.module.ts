import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { jwtConfig, PrismaService, RedisService } from 'src/config';
import { DbService } from './db.service';
import { DealersController } from './dealers.controller';
import { DealersService } from './dealers.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtConfig,
    }),
  ],
  controllers: [DealersController],
  providers: [PrismaService, DbService, DealersService, RedisService],
  exports: [],
})
export class DealersModule {}
