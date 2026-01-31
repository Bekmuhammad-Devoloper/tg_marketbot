import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { PrismaModule } from './prisma/prisma.module';
import { BotModule } from './bot/bot.module';
import { UsersModule } from './users/users.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { AdminModule } from './admin/admin.module';
import { WebappModule } from './webapp/webapp.module';
import { ContestModule } from './contest/contest.module';
import { ChannelModule } from './channel/channel.module';
import { BonusModule } from './bonus/bonus.module';
import { LotteryModule } from './lottery/lottery.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TelegrafModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        token: configService.get<string>('BOT_TOKEN') || 'placeholder_token',
        launchOptions: configService.get<string>('BOT_TOKEN')?.startsWith('placeholder') 
          ? false 
          : { dropPendingUpdates: true },
      }),
      inject: [ConfigService],
    }),
    PrismaModule,
    BotModule,
    UsersModule,
    OrdersModule,
    PaymentsModule,
    AdminModule,
    WebappModule,
    ContestModule,
    ChannelModule,
    BonusModule,
    LotteryModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
