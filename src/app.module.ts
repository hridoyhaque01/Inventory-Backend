import { BullModule } from '@nestjs/bullmq';
import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ThrottlerModule, ThrottlerModuleOptions } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DealersModule } from './app/dealers/dealers.module';
import { ProductsModule } from './app/products/products.module';
import { UsersModule } from './app/users/users.module';
import { AppConfig, envConfig, PrismaService, RedisService } from './config';
import { MailService } from './config/mails/mail.service';
import { UploadService } from './config/multer/upload.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
    }),
    ThrottlerModule.forRootAsync({
      useFactory: async (
        configService: ConfigService,
      ): Promise<ThrottlerModuleOptions> => {
        const ttl = configService.get<number>('throttle.ttl') || 60000;
        const limit = configService.get<number>('throttle.limit') || 5;
        return {
          throttlers: [
            {
              ttl,
              limit,
            },
          ],
        };
      },
      inject: [ConfigService],
    }),
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),
    UsersModule,
    ProductsModule,
    DealersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    PrismaService,
    RedisService,
    MailService,
    UploadService,
    {
      provide: 'APP_INTERCEPTOR',
      useClass: FileFieldsInterceptor([
        { name: 'image', maxCount: 1 },
        { name: 'document', maxCount: 1 },
        { name: 'documents' },
        { name: 'thumbnail', maxCount: 1 },
        { name: 'file' },
        { name: 'files', maxCount: 10 },
      ]),
    },
  ],
  exports: [MailService, UploadService],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly configService: ConfigService) {}
  onModuleInit() {
    AppConfig.initialize(this.configService);
  }
}
