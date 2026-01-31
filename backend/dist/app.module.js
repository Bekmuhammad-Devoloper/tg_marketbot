"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nestjs_telegraf_1 = require("nestjs-telegraf");
const prisma_module_1 = require("./prisma/prisma.module");
const bot_module_1 = require("./bot/bot.module");
const users_module_1 = require("./users/users.module");
const orders_module_1 = require("./orders/orders.module");
const payments_module_1 = require("./payments/payments.module");
const admin_module_1 = require("./admin/admin.module");
const webapp_module_1 = require("./webapp/webapp.module");
const contest_module_1 = require("./contest/contest.module");
const channel_module_1 = require("./channel/channel.module");
const bonus_module_1 = require("./bonus/bonus.module");
const lottery_module_1 = require("./lottery/lottery.module");
const analytics_module_1 = require("./analytics/analytics.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            nestjs_telegraf_1.TelegrafModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => ({
                    token: configService.get('BOT_TOKEN') || 'placeholder_token',
                    launchOptions: configService.get('BOT_TOKEN')?.startsWith('placeholder')
                        ? false
                        : { dropPendingUpdates: true },
                }),
                inject: [config_1.ConfigService],
            }),
            prisma_module_1.PrismaModule,
            bot_module_1.BotModule,
            users_module_1.UsersModule,
            orders_module_1.OrdersModule,
            payments_module_1.PaymentsModule,
            admin_module_1.AdminModule,
            webapp_module_1.WebappModule,
            contest_module_1.ContestModule,
            channel_module_1.ChannelModule,
            bonus_module_1.BonusModule,
            lottery_module_1.LotteryModule,
            analytics_module_1.AnalyticsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map