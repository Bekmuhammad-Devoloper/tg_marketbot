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
exports.WebappController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const users_service_1 = require("../users/users.service");
const orders_service_1 = require("../orders/orders.service");
const payments_service_1 = require("../payments/payments.service");
const crypto = require("crypto");
let WebappController = class WebappController {
    constructor(usersService, ordersService, paymentsService) {
        this.usersService = usersService;
        this.ordersService = ordersService;
        this.paymentsService = paymentsService;
    }
    validateInitData(initData, botToken) {
        try {
            const urlParams = new URLSearchParams(initData);
            const hash = urlParams.get('hash');
            urlParams.delete('hash');
            const dataCheckString = Array.from(urlParams.entries())
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => `${key}=${value}`)
                .join('\n');
            const secretKey = crypto
                .createHmac('sha256', 'WebAppData')
                .update(botToken)
                .digest();
            const calculatedHash = crypto
                .createHmac('sha256', secretKey)
                .update(dataCheckString)
                .digest('hex');
            return calculatedHash === hash;
        }
        catch {
            return false;
        }
    }
    async initWebapp(initData) {
        try {
            const urlParams = new URLSearchParams(initData);
            const userParam = urlParams.get('user');
            if (!userParam) {
                return { error: 'User data not found' };
            }
            const telegramUser = JSON.parse(userParam);
            const user = await this.usersService.findOrCreate(BigInt(telegramUser.id), {
                username: telegramUser.username,
                firstName: telegramUser.first_name,
                lastName: telegramUser.last_name,
                languageCode: telegramUser.language_code,
            });
            const referralStats = await this.usersService.getReferralStats(user.id);
            return {
                user: {
                    id: user.id,
                    telegramId: user.telegramId.toString(),
                    username: user.username,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    languageCode: user.languageCode,
                    paymentMethod: user.paymentMethod,
                    bonusStars: user.bonusStars,
                    referralCode: user.referralCode,
                },
                referralStats,
                prices: {
                    stars: orders_service_1.STARS_PRICES,
                    premium: orders_service_1.PREMIUM_PRICES,
                },
            };
        }
        catch (error) {
            console.error('Init webapp error:', error);
            return { error: 'Failed to initialize' };
        }
    }
    async updateLanguage(data) {
        return this.usersService.updateLanguage(BigInt(data.telegramId), data.languageCode);
    }
    async updatePaymentMethod(data) {
        return this.usersService.updatePaymentMethod(BigInt(data.telegramId), data.paymentMethod);
    }
    async createOrder(data) {
        const user = await this.usersService.findByTelegramId(BigInt(data.telegramId));
        if (!user) {
            return { error: 'User not found' };
        }
        const order = await this.ordersService.createOrder({
            userId: user.id,
            type: data.type,
            quantity: data.quantity,
            paymentMethod: data.paymentMethod,
            recipientUsername: data.recipientUsername,
        });
        const paymentUrl = data.paymentMethod === 'payme'
            ? this.paymentsService.generatePaymeUrl(order.orderId, order.amount)
            : this.paymentsService.generateClickUrl(order.orderId, order.amount);
        return {
            order: {
                id: order.id,
                orderId: order.orderId,
                type: order.type,
                quantity: order.quantity,
                amount: order.amount,
                status: order.status,
                paymentMethod: order.paymentMethod,
            },
            paymentUrl,
        };
    }
    async getUserOrders(telegramId, page = '1') {
        const user = await this.usersService.findByTelegramId(BigInt(telegramId));
        if (!user) {
            return { orders: [], total: 0 };
        }
        return this.ordersService.getUserOrders(user.id, parseInt(page));
    }
    async getReferralInfo(telegramId) {
        const user = await this.usersService.findByTelegramId(BigInt(telegramId));
        if (!user) {
            return { error: 'User not found' };
        }
        const stats = await this.usersService.getReferralStats(user.id);
        return {
            referralCode: user.referralCode,
            referralLink: `https://t.me/tezstar_bot?start=${user.referralCode}`,
            stats,
            bonusStars: user.bonusStars,
        };
    }
};
exports.WebappController = WebappController;
__decorate([
    (0, common_1.Get)('init'),
    (0, swagger_1.ApiOperation)({ summary: 'Initialize webapp and get user data' }),
    __param(0, (0, common_1.Headers)('x-telegram-init-data')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebappController.prototype, "initWebapp", null);
__decorate([
    (0, common_1.Put)('user/language'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user language' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebappController.prototype, "updateLanguage", null);
__decorate([
    (0, common_1.Put)('user/payment-method'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user payment method' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebappController.prototype, "updatePaymentMethod", null);
__decorate([
    (0, common_1.Post)('orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Create order and get payment URL' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebappController.prototype, "createOrder", null);
__decorate([
    (0, common_1.Get)('orders/:telegramId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user orders' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __param(1, (0, common_1.Query)('page')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WebappController.prototype, "getUserOrders", null);
__decorate([
    (0, common_1.Get)('referral/:telegramId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get referral info and stats' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebappController.prototype, "getReferralInfo", null);
exports.WebappController = WebappController = __decorate([
    (0, swagger_1.ApiTags)('WebApp'),
    (0, common_1.Controller)('api/webapp'),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        orders_service_1.OrdersService,
        payments_service_1.PaymentsService])
], WebappController);
//# sourceMappingURL=webapp.controller.js.map