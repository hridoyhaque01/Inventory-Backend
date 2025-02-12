import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import {
  HashService,
  jwtConfig,
  MailService,
  PrismaService,
  RedisService,
  UploadService,
} from 'src/config';
import { DbService } from './db.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtConfig,
    }),
  ],
  controllers: [UsersController],
  providers: [
    DbService,
    UsersService,
    PrismaService,
    RedisService,
    HashService,
    MailService,
    UploadService,
  ],
})
export class UsersModule {}
