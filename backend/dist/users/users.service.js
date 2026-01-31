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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const uuid_1 = require("uuid");
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findOrCreate(telegramId, data) {
        let user = await this.prisma.user.findUnique({
            where: { telegramId },
            include: {
                referrals: true,
                referredBy: true,
            },
        });
        if (!user) {
            const referralCode = this.generateReferralCode();
            let referredById;
            if (data.referralCode) {
                const referrer = await this.prisma.user.findUnique({
                    where: { referralCode: data.referralCode },
                });
                if (referrer) {
                    referredById = referrer.id;
                }
            }
            user = await this.prisma.user.create({
                data: {
                    telegramId,
                    username: data.username,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    languageCode: data.languageCode || 'uz',
                    referralCode,
                    referredById,
                },
                include: {
                    referrals: true,
                    referredBy: true,
                },
            });
        }
        else {
            user = await this.prisma.user.update({
                where: { id: user.id },
                data: {
                    username: data.username,
                    firstName: data.firstName,
                    lastName: data.lastName,
                },
                include: {
                    referrals: true,
                    referredBy: true,
                },
            });
        }
        return user;
    }
    async findByTelegramId(telegramId) {
        return this.prisma.user.findUnique({
            where: { telegramId },
            include: {
                referrals: true,
                referredBy: true,
            },
        });
    }
    async findById(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                referrals: true,
                referredBy: true,
            },
        });
    }
    async findByReferralCode(referralCode) {
        return this.prisma.user.findUnique({
            where: { referralCode },
        });
    }
    async updateLanguage(telegramId, languageCode) {
        return this.prisma.user.update({
            where: { telegramId },
            data: { languageCode },
        });
    }
    async updatePaymentMethod(telegramId, paymentMethod) {
        return this.prisma.user.update({
            where: { telegramId },
            data: { paymentMethod },
        });
    }
    async addBonusStars(userId, amount, description) {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                bonusStars: { increment: amount },
            },
        });
        await this.prisma.transaction.create({
            data: {
                userId,
                type: 'referral_bonus',
                amount,
                description,
            },
        });
    }
    async getReferralStats(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                referrals: {
                    include: {
                        orders: {
                            where: { status: 'completed' },
                        },
                    },
                },
            },
        });
        const totalReferrals = user?.referrals.length || 0;
        const activeReferrals = user?.referrals.filter(r => r.orders.length > 0).length || 0;
        return {
            totalReferrals,
            activeReferrals,
            referralCode: user?.referralCode,
        };
    }
    async getAllUsers(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    referrals: true,
                    orders: true,
                },
            }),
            this.prisma.user.count(),
        ]);
        return {
            users,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }
    async banUser(telegramId, ban) {
        return this.prisma.user.update({
            where: { telegramId },
            data: { isBanned: ban },
        });
    }
    async getStatistics() {
        const [totalUsers, todayUsers, totalOrders, completedOrders] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({
                where: {
                    createdAt: {
                        gte: new Date(new Date().setHours(0, 0, 0, 0)),
                    },
                },
            }),
            this.prisma.order.count(),
            this.prisma.order.count({ where: { status: 'completed' } }),
        ]);
        const totalRevenue = await this.prisma.order.aggregate({
            where: { status: 'completed' },
            _sum: { amount: true },
        });
        return {
            totalUsers,
            todayUsers,
            totalOrders,
            completedOrders,
            totalRevenue: totalRevenue._sum.amount || 0,
        };
    }
    generateReferralCode() {
        return (0, uuid_1.v4)().substring(0, 8).toUpperCase();
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map