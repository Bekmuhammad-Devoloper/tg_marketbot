import { Module } from '@nestjs/common';
import { BotUpdate } from './bot.update';
import { UsersModule } from '../users/users.module';
import { OrdersModule } from '../orders/orders.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [UsersModule, OrdersModule, PaymentsModule],
  providers: [BotUpdate],
})
export class BotModule {}
