import { Module } from '@nestjs/common';
import { WebappController } from './webapp.controller';
import { UsersModule } from '../users/users.module';
import { OrdersModule } from '../orders/orders.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [UsersModule, OrdersModule, PaymentsModule],
  controllers: [WebappController],
})
export class WebappModule {}
