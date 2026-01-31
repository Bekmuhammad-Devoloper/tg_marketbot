import { Context } from 'telegraf';
import { UsersService } from '../users/users.service';
import { OrdersService } from '../orders/orders.service';
import { PaymentsService } from '../payments/payments.service';
import { ConfigService } from '@nestjs/config';
interface TelegrafContext extends Context {
    session?: any;
    match?: RegExpMatchArray;
}
export declare class BotUpdate {
    private usersService;
    private ordersService;
    private paymentsService;
    private configService;
    private adminIds;
    private webappUrl;
    constructor(usersService: UsersService, ordersService: OrdersService, paymentsService: PaymentsService, configService: ConfigService);
    onStart(ctx: TelegrafContext): Promise<void>;
    onAdmin(ctx: TelegrafContext): Promise<import("@telegraf/types").Message.TextMessage | undefined>;
    onAdminUsers(ctx: TelegrafContext): Promise<void>;
    onAdminOrders(ctx: TelegrafContext): Promise<void>;
    onAdminBroadcast(ctx: TelegrafContext): Promise<void>;
    onAdminBack(ctx: TelegrafContext): Promise<void>;
    onBroadcast(ctx: TelegrafContext): Promise<import("@telegraf/types").Message.TextMessage | undefined>;
    onWebAppData(ctx: TelegrafContext): Promise<void>;
    private handleCreateOrder;
    private handleUpdateLanguage;
    private handleUpdatePaymentMethod;
    onCancelOrder(ctx: TelegrafContext): Promise<void>;
}
export {};
