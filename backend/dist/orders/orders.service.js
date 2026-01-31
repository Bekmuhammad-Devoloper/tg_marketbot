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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = exports.PREMIUM_PRICES = exports.STARS_PRICES = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const uuid_1 = require("uuid");
exports.STARS_PRICES = {
    50: 8000,
    100: 15000,
    250: 35000,
    500: 65000,
    1000: 120000,
};
exports.PREMIUM_PRICES = {
    1: 65000,
    3: 180000,
    6: 330000,
    12: 600000,
};
let OrdersService = class OrdersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createOrder(data) {
        const prices = data.type === 'stars' ? exports.STARS_PRICES : exports.PREMIUM_PRICES;
        const amount = prices[data.quantity];
        if (!amount) {
            throw new Error('Invalid quantity');
        }
        const orderId = this.generateOrderId();
        return this.prisma.order.create({
            data: {
                orderId,
                userId: data.userId,
                type: data.type,
                quantity: data.quantity,
                amount,
                paymentMethod: data.paymentMethod,
                recipientId: data.recipientId,
                recipientUsername: data.recipientUsername,
            },
        });
    }
    async findByOrderId(orderId) {
        return this.prisma.order.findUnique({
            where: { orderId },
            include: { user: true },
        });
    }
    async updateOrderStatus(orderId, status, paymentId) {
        return this.prisma.order.update({
            where: { orderId },
            data: {
                status,
                paymentId,
            },
        });
    }
    async completeOrder(orderId) {
        const order = await this.prisma.order.update({
            where: { orderId },
            data: { status: 'completed' },
            include: { user: true },
        });
        await this.prisma.transaction.create({
            data: {
                userId: order.userId,
                type: 'purchase',
                amount: order.amount,
                description: `${order.type === 'stars' ? order.quantity + ' Stars' : order.quantity + ' oy Premium'} sotib olindi`,
                orderId: order.orderId,
            },
        });
        if (order.user.referredById) {
            await this.processReferralBonus(order);
        }
        return order;
    }
    async processReferralBonus(order) {
        const referrer = await this.prisma.user.findUnique({
            where: { id: order.user.referredById },
        });
        if (!referrer)
            return;
        let bonusAmount = 0;
        let description = '';
        if (order.type === 'premium') {
            bonusAmount = 15;
            description = `Premium referral bonus - ${order.user.firstName || order.user.username}`;
        }
        else if (order.type === 'stars' && order.quantity >= 100) {
            bonusAmount = Math.floor(order.quantity / 100) * 5;
            description = `Stars referral bonus - ${order.user.firstName || order.user.username}`;
        }
        if (bonusAmount > 0) {
            await this.prisma.user.update({
                where: { id: referrer.id },
                data: { bonusStars: { increment: bonusAmount } },
            });
            await this.prisma.transaction.create({
                data: {
                    userId: referrer.id,
                    type: 'referral_bonus',
                    amount: bonusAmount,
                    description,
                    orderId: order.orderId,
                },
            });
        }
    }
    async getUserOrders(userId, page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const [orders, total] = await Promise.all([
            this.prisma.order.findMany({
                where: { userId },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.order.count({ where: { userId } }),
        ]);
        return {
            orders,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getAllOrders(page = 1, limit = 20, status) {
        const skip = (page - 1) * limit;
        const where = status ? { status } : {};
        const [orders, total] = await Promise.all([
            this.prisma.order.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { user: true },
            }),
            this.prisma.order.count({ where }),
        ]);
        return {
            orders,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getOrderStatistics() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [totalOrders, todayOrders, pendingOrders, completedOrders, totalRevenue, todayRevenue,] = await Promise.all([
            this.prisma.order.count(),
            this.prisma.order.count({ where: { createdAt: { gte: today } } }),
            this.prisma.order.count({ where: { status: 'pending' } }),
            this.prisma.order.count({ where: { status: 'completed' } }),
            this.prisma.order.aggregate({
                where: { status: 'completed' },
                _sum: { amount: true },
            }),
            this.prisma.order.aggregate({
                where: { status: 'completed', createdAt: { gte: today } },
                _sum: { amount: true },
            }),
        ]);
        return {
            totalOrders,
            todayOrders,
            pendingOrders,
            completedOrders,
            totalRevenue: totalRevenue._sum.amount || 0,
            todayRevenue: todayRevenue._sum.amount || 0,
        };
    }
    generateOrderId() {
        const timestamp = Date.now().toString(36);
        const random = (0, uuid_1.v4)().substring(0, 6);
        return `TS${timestamp}${random}`.toUpperCase();
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map