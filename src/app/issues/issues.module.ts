import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { jwtConfig, PrismaService, RedisService } from 'src/config';
import { DbService } from './db.service';
import { IssuesController } from './issues.controller';
import { IssuesService } from './issues.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtConfig,
    }),
  ],
  controllers: [IssuesController],
  providers: [PrismaService, DbService, IssuesService, RedisService],
  exports: [],
})
export class IssuesModule {}
