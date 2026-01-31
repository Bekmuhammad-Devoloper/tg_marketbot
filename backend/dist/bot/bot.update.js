"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotUpdate = void 0;
const nestjs_telegraf_1 = require("nestjs-telegraf");
const telegraf_1 = require("telegraf");
const users_service_1 = require("../users/users.service");
const orders_service_1 = require("../orders/orders.service");
const payments_service_1 = require("../payments/payments.service");
const translations_1 = require("../i18n/translations");
const config_1 = require("@nestjs/config");
let BotUpdate = class BotUpdate {
    constructor(usersService, ordersService, paymentsService, configService) {
        this.usersService = usersService;
        this.ordersService = ordersService;
        this.paymentsService = paymentsService;
        this.configService = configService;
        this.adminIds = (this.configService.get('ADMIN_IDS') || '')
            .split(',')
            .map((id) => parseInt(id.trim()))
            .filter((id) => !isNaN(id));
        this.webappUrl = this.configService.get('WEBAPP_URL') || '';
    }
    async onStart(ctx) {
        const from = ctx.from;
        if (!from)
            return;
        const startPayload = ctx.startPayload;
        const user = await this.usersService.findOrCreate(BigInt(from.id), {
            username: from.username,
            firstName: from.first_name,
            lastName: from.last_name,
            languageCode: from.language_code,
            referralCode: startPayload,
        });
        const lang = (user.languageCode || 'uz');
        const name = from.first_name || from.username || 'User';
        await ctx.reply((0, translations_1.t)(lang, 'welcome', { name }), telegraf_1.Markup.keyboard([
            [
                telegraf_1.Markup.button.webApp((0, translations_1.t)(lang, 'stars'), `${this.webappUrl}?tab=stars`),
                telegraf_1.Markup.button.webApp((0, translations_1.t)(lang, 'premium'), `${this.webappUrl}?tab=premium`),
            ],
            [
                telegraf_1.Markup.button.webApp((0, translations_1.t)(lang, 'referral'), `${this.webappUrl}?tab=referral`),
                telegraf_1.Markup.button.webApp((0, translations_1.t)(lang, 'profile'), `${this.webappUrl}?tab=profile`),
            ],
        ]).resize());
    }
    async onAdmin(ctx) {
        const from = ctx.from;
        if (!from || !this.adminIds.includes(from.id)) {
            return ctx.reply('❌ Access denied');
        }
        const stats = await this.usersService.getStatistics();
        const orderStats = await this.ordersService.getOrderStatistics();
        await ctx.reply(`🔐 *Admin Panel*\n\n` +
            `👥 *Foydalanuvchilar:*\n` +
            `  ├ Jami: ${stats.totalUsers}\n` +
            `  └ Bugun: ${stats.todayUsers}\n\n` +
            `📦 *Buyurtmalar:*\n` +
            `  ├ Jami: ${orderStats.totalOrders}\n` +
            `  ├ Bugun: ${orderStats.todayOrders}\n` +
            `  ├ Kutilmoqda: ${orderStats.pendingOrders}\n` +
            `  └ Bajarilgan: ${orderStats.completedOrders}\n\n` +
            `💰 *Daromad:*\n` +
            `  ├ Jami: ${orderStats.totalRevenue.toLocaleString()} so'm\n` +
            `  └ Bugun: ${orderStats.todayRevenue.toLocaleString()} so'm`, {
            parse_mode: 'Markdown',
            ...telegraf_1.Markup.inlineKeyboard([
                [
                    telegraf_1.Markup.button.callback('👥 Foydalanuvchilar', 'admin_users'),
                    telegraf_1.Markup.button.callback('📦 Buyurtmalar', 'admin_orders'),
                ],
                [
                    telegraf_1.Markup.button.callback('📢 Xabar yuborish', 'admin_broadcast'),
                    telegraf_1.Markup.button.callback('⚙️ Sozlamalar', 'admin_settings'),
                ],
            ]),
        });
    }
    async onAdminUsers(ctx) {
        const from = ctx.from;
        if (!from || !this.adminIds.includes(from.id))
            return;
        const { users, total, page, totalPages } = await this.usersService.getAllUsers(1, 10);
        let message = `👥 *Foydalanuvchilar* (${total} ta)\n\n`;
        users.forEach((user, index) => {
            message += `${index + 1}. ${user.firstName || 'No name'} (@${user.username || 'N/A'})\n`;
            message += `   ID: \`${user.telegramId}\`\n`;
            message += `   Referrallar: ${user.referrals?.length || 0}\n\n`;
        });
        await ctx.editMessageText(message, {
            parse_mode: 'Markdown',
            ...telegraf_1.Markup.inlineKeyboard([
                [
                    telegraf_1.Markup.button.callback('⬅️ Orqaga', 'admin_back'),
                ],
            ]),
        });
    }
    async onAdminOrders(ctx) {
        const from = ctx.from;
        if (!from || !this.adminIds.includes(from.id))
            return;
        const { orders, total } = await this.ordersService.getAllOrders(1, 10);
        let message = `📦 *Buyurtmalar* (${total} ta)\n\n`;
        orders.forEach((order, index) => {
            const statusEmoji = {
                pending: '⏳',
                processing: '🔄',
                completed: '✅',
                cancelled: '❌',
            }[order.status] || '❓';
            message += `${index + 1}. ${statusEmoji} #${order.orderId}\n`;
            message += `   ${order.type === 'stars' ? '⭐' : '💎'} ${order.quantity} ${order.type}\n`;
            message += `   💰 ${order.amount.toLocaleString()} so'm\n`;
            message += `   📅 ${order.createdAt.toLocaleDateString()}\n\n`;
        });
        await ctx.editMessageText(message, {
            parse_mode: 'Markdown',
            ...telegraf_1.Markup.inlineKeyboard([
                [
                    telegraf_1.Markup.button.callback('⏳ Kutilmoqda', 'admin_orders_pending'),
                    telegraf_1.Markup.button.callback('✅ Bajarilgan', 'admin_orders_completed'),
                ],
                [
                    telegraf_1.Markup.button.callback('⬅️ Orqaga', 'admin_back'),
                ],
            ]),
        });
    }
    async onAdminBroadcast(ctx) {
        const from = ctx.from;
        if (!from || !this.adminIds.includes(from.id))
            return;
        await ctx.editMessageText('📢 *Xabar yuborish*\n\nBarcha foydalanuvchilarga xabar yuborish uchun quyidagi formatda yozing:\n\n`/broadcast Sizning xabaringiz`', {
            parse_mode: 'Markdown',
            ...telegraf_1.Markup.inlineKeyboard([
                [telegraf_1.Markup.button.callback('⬅️ Orqaga', 'admin_back')],
            ]),
        });
    }
    async onAdminBack(ctx) {
        await ctx.deleteMessage();
        await this.onAdmin(ctx);
    }
    async onBroadcast(ctx) {
        const from = ctx.from;
        if (!from || !this.adminIds.includes(from.id)) {
            return;
        }
        const message = ctx.message?.text?.replace('/broadcast ', '');
        if (!message || message === '/broadcast') {
            return ctx.reply('❌ Xabar matni kiritilmadi');
        }
        const { users } = await this.usersService.getAllUsers(1, 10000);
        let sent = 0;
        let failed = 0;
        for (const user of users) {
            try {
                await ctx.telegram.sendMessage(user.telegramId.toString(), message);
                sent++;
            }
            catch {
                failed++;
            }
        }
        await ctx.reply(`✅ Xabar yuborildi\n\n📤 Yuborildi: ${sent}\n❌ Xato: ${failed}`);
    }
    async onWebAppData(ctx) {
        const data = ctx.webAppData?.data;
        if (!data)
            return;
        try {
            const parsed = JSON.parse(data.text());
            switch (parsed.action) {
                case 'create_order':
                    await this.handleCreateOrder(ctx, parsed);
                    break;
                case 'update_language':
                    await this.handleUpdateLanguage(ctx, parsed);
                    break;
                case 'update_payment_method':
                    await this.handleUpdatePaymentMethod(ctx, parsed);
                    break;
            }
        }
        catch (error) {
            console.error('WebApp data error:', error);
        }
    }
    async handleCreateOrder(ctx, data) {
        const from = ctx.from;
        if (!from)
            return;
        const user = await this.usersService.findByTelegramId(BigInt(from.id));
        if (!user)
            return;
        const order = await this.ordersService.createOrder({
            userId: user.id,
            type: data.type,
            quantity: data.quantity,
            paymentMethod: data.paymentMethod,
            recipientId: data.recipientId ? BigInt(data.recipientId) : undefined,
            recipientUsername: data.recipientUsername,
        });
        const paymentUrl = data.paymentMethod === 'payme'
            ? this.paymentsService.generatePaymeUrl(order.orderId, order.amount)
            : this.paymentsService.generateClickUrl(order.orderId, order.amount);
        const lang = (user.languageCode || 'uz');
        await ctx.reply(`${(0, translations_1.t)(lang, 'confirmPurchase', {
            product: `${order.quantity} ${order.type === 'stars' ? 'Stars' : 'oy Premium'}`,
            price: order.amount.toLocaleString(),
            method: order.paymentMethod === 'payme' ? 'Payme' : 'Click',
        })}`, telegraf_1.Markup.inlineKeyboard([
            [telegraf_1.Markup.button.url((0, translations_1.t)(lang, 'pay'), paymentUrl)],
            [telegraf_1.Markup.button.callback((0, translations_1.t)(lang, 'cancel'), `cancel_order_${order.orderId}`)],
        ]));
    }
    async handleUpdateLanguage(ctx, data) {
        const from = ctx.from;
        if (!from)
            return;
        await this.usersService.updateLanguage(BigInt(from.id), data.language);
        const lang = data.language;
        await ctx.reply(`✅ ${(0, translations_1.t)(lang, 'confirm')}`);
    }
    async handleUpdatePaymentMethod(ctx, data) {
        const from = ctx.from;
        if (!from)
            return;
        await this.usersService.updatePaymentMethod(BigInt(from.id), data.paymentMethod);
        const user = await this.usersService.findByTelegramId(BigInt(from.id));
        const lang = (user?.languageCode || 'uz');
        await ctx.reply(`✅ ${(0, translations_1.t)(lang, 'save')}`);
    }
    async onCancelOrder(ctx) {
        const orderId = ctx.match?.[1];
        if (!orderId)
            return;
        await this.ordersService.updateOrderStatus(orderId, 'cancelled');
        const from = ctx.from;
        if (!from)
            return;
        const user = await this.usersService.findByTelegramId(BigInt(from.id));
        const lang = (user?.languageCode || 'uz');
        await ctx.editMessageText(`❌ Buyurtma bekor qilindi`);
    }
};
exports.BotUpdate = BotUpdate;
__decorate([
    (0, nestjs_telegraf_1.Start)(),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onStart", null);
__decorate([
    (0, nestjs_telegraf_1.Command)('admin'),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onAdmin", null);
__decorate([
    (0, nestjs_telegraf_1.Action)('admin_users'),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onAdminUsers", null);
__decorate([
    (0, nestjs_telegraf_1.Action)('admin_orders'),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onAdminOrders", null);
__decorate([
    (0, nestjs_telegraf_1.Action)('admin_broadcast'),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onAdminBroadcast", null);
__decorate([
    (0, nestjs_telegraf_1.Action)('admin_back'),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onAdminBack", null);
__decorate([
    (0, nestjs_telegraf_1.Command)('broadcast'),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onBroadcast", null);
__decorate([
    (0, nestjs_telegraf_1.On)('web_app_data'),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onWebAppData", null);
__decorate([
    (0, nestjs_telegraf_1.Action)(/cancel_order_(.+)/),
    __param(0, (0, nestjs_telegraf_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotUpdate.prototype, "onCancelOrder", null);
exports.BotUpdate = BotUpdate = __decorate([
    (0, nestjs_telegraf_1.Update)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        orders_service_1.OrdersService,
        payments_service_1.PaymentsService,
        config_1.ConfigService])
], BotUpdate);
//# sourceMappingURL=bot.update.js.map