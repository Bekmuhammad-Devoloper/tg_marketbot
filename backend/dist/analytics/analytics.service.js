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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async updateDailyStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [newUsers, totalOrders, completedOrders, totalRevenue, gamesPlayed, gamesRevenue,] = await Promise.all([
            this.prisma.user.count({
                where: { createdAt: { gte: today } },
            }),
            this.prisma.order.count({
                where: { createdAt: { gte: today } },
            }),
            this.prisma.order.count({
                where: { createdAt: { gte: today }, status: 'completed' },
            }),
            this.prisma.order.aggregate({
                where: { createdAt: { gte: today }, status: 'completed' },
                _sum: { totalAmount: true },
            }),
            this.prisma.spinWheel.count({
                where: { createdAt: { gte: today } },
            }).then(async (spinCount) => {
                const lotteryCount = await this.prisma.lotteryGame.count({
                    where: { createdAt: { gte: today } },
                });
                return spinCount + lotteryCount;
            }),
            this.prisma.spinWheel.aggregate({
                where: { createdAt: { gte: today } },
                _sum: { betAmount: true, winAmount: true },
            }).then(async (spinStats) => {
                const lotteryStats = await this.prisma.lotteryGame.aggregate({
                    where: { createdAt: { gte: today } },
                    _sum: { betAmount: true, winAmount: true },
                });
                const totalBet = (spinStats._sum?.betAmount || 0) + (lotteryStats._sum?.betAmount || 0);
                const totalWon = (spinStats._sum?.winAmount || 0) + (lotteryStats._sum?.winAmount || 0);
                return totalBet - totalWon;
            }),
        ]);
        const activeUsers = await this.prisma.userActivity.count({
            where: { lastActive: { gte: today } },
        });
        await this.prisma.dailyStats.upsert({
            where: { date: today },
            update: {
                newUsers,
                activeUsers,
                totalOrders,
                completedOrders,
                totalRevenue: totalRevenue._sum?.totalAmount || 0,
                gamesPlayed,
                gamesRevenue,
            },
            create: {
                date: today,
                newUsers,
                activeUsers,
                totalOrders,
                completedOrders,
                totalRevenue: totalRevenue._sum?.totalAmount || 0,
                gamesPlayed,
                gamesRevenue,
            },
        });
        return { success: true, date: today };
    }
    async getDailyStats(date) {
        const targetDate = date || new Date();
        targetDate.setHours(0, 0, 0, 0);
        return this.prisma.dailyStats.findUnique({
            where: { date: targetDate },
        });
    }
    async getWeeklyStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        const stats = await this.prisma.dailyStats.findMany({
            where: { date: { gte: weekAgo, lte: today } },
            orderBy: { date: 'asc' },
        });
        const totals = stats.reduce((acc, stat) => ({
            newUsers: acc.newUsers + stat.newUsers,
            activeUsers: Math.max(acc.activeUsers, stat.activeUsers),
            totalOrders: acc.totalOrders + stat.totalOrders,
            completedOrders: acc.completedOrders + stat.completedOrders,
            totalRevenue: acc.totalRevenue + stat.totalRevenue,
            gamesPlayed: acc.gamesPlayed + stat.gamesPlayed,
            gamesRevenue: acc.gamesRevenue + stat.gamesRevenue,
        }), {
            newUsers: 0,
            activeUsers: 0,
            totalOrders: 0,
            completedOrders: 0,
            totalRevenue: 0,
            gamesPlayed: 0,
            gamesRevenue: 0,
        });
        return { daily: stats, totals };
    }
    async getMonthlyStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        const stats = await this.prisma.dailyStats.findMany({
            where: { date: { gte: monthAgo, lte: today } },
            orderBy: { date: 'asc' },
        });
        const totals = stats.reduce((acc, stat) => ({
            newUsers: acc.newUsers + stat.newUsers,
            activeUsers: Math.max(acc.activeUsers, stat.activeUsers),
            totalOrders: acc.totalOrders + stat.totalOrders,
            completedOrders: acc.completedOrders + stat.completedOrders,
            totalRevenue: acc.totalRevenue + stat.totalRevenue,
            gamesPlayed: acc.gamesPlayed + stat.gamesPlayed,
            gamesRevenue: acc.gamesRevenue + stat.gamesRevenue,
        }), {
            newUsers: 0,
            activeUsers: 0,
            totalOrders: 0,
            completedOrders: 0,
            totalRevenue: 0,
            gamesPlayed: 0,
            gamesRevenue: 0,
        });
        return { daily: stats, totals };
    }
    async updateUserActivity(telegramId, action) {
        const now = new Date();
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);
        let activity = await this.prisma.userActivity.findUnique({
            where: { telegramId },
        });
        if (!activity) {
            activity = await this.prisma.userActivity.create({
                data: {
                    telegramId,
                    totalActions: 1,
                    lastAction: action,
                },
            });
        }
        else {
            const lastActiveDate = new Date(activity.lastActive);
            lastActiveDate.setHours(0, 0, 0, 0);
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            let newStreak = activity.dailyStreak;
            if (lastActiveDate.getTime() === yesterday.getTime()) {
                newStreak = activity.dailyStreak + 1;
            }
            else if (lastActiveDate.getTime() < yesterday.getTime()) {
                newStreak = 1;
            }
            activity = await this.prisma.userActivity.update({
                where: { telegramId },
                data: {
                    lastActive: now,
                    totalActions: { increment: 1 },
                    lastAction: action,
                    dailyStreak: newStreak,
                    longestStreak: Math.max(activity.longestStreak, newStreak),
                },
            });
        }
        return activity;
    }
    async getUserStats(telegramId) {
        const [user, activity, orders, transactions, spins, lottery] = await Promise.all([
            this.prisma.user.findUnique({ where: { telegramId } }),
            this.prisma.userActivity.findUnique({ where: { telegramId } }),
            this.prisma.order.count({ where: { user: { telegramId } } }),
            this.prisma.transaction.aggregate({
                where: { user: { telegramId } },
                _sum: { amount: true },
            }),
            this.prisma.spinWheel.aggregate({
                where: { telegramId },
                _sum: { totalWon: true },
                _count: true,
            }),
            this.prisma.lotteryGame.aggregate({
                where: { telegramId },
                _sum: { winAmount: true },
                _count: true,
            }),
        ]);
        return {
            user,
            activity,
            stats: {
                totalOrders: orders,
                totalTransactions: transactions._sum?.amount || 0,
                spinGames: spins._count,
                spinWinnings: spins._sum?.totalWon || 0,
                lotteryGames: lottery._count,
                lotteryWinnings: lottery._sum?.winAmount || 0,
            },
        };
    }
    async getDashboardStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [totalUsers, activeToday, totalOrders, completedOrders, pendingOrders, totalRevenue, todayRevenue, totalContests, activeContests,] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.userActivity.count({
                where: { lastActive: { gte: today } },
            }),
            this.prisma.order.count(),
            this.prisma.order.count({ where: { status: 'completed' } }),
            this.prisma.order.count({ where: { status: 'pending' } }),
            this.prisma.order.aggregate({
                where: { status: 'completed' },
                _sum: { totalAmount: true },
            }),
            this.prisma.order.aggregate({
                where: { status: 'completed', createdAt: { gte: today } },
                _sum: { totalAmount: true },
            }),
            this.prisma.contest.count(),
            this.prisma.contest.count({ where: { status: 'active' } }),
        ]);
        return {
            users: {
                total: totalUsers,
                activeToday,
            },
            orders: {
                total: totalOrders,
                completed: completedOrders,
                pending: pendingOrders,
            },
            revenue: {
                total: totalRevenue._sum?.totalAmount || 0,
                today: todayRevenue._sum?.totalAmount || 0,
            },
            contests: {
                total: totalContests,
                active: activeContests,
            },
        };
    }
    async getTopUsers(limit = 10) {
        return this.prisma.user.findMany({
            orderBy: [
                { orders: { _count: 'desc' } },
            ],
            take: limit,
            include: {
                _count: {
                    select: { orders: true },
                },
            },
        });
    }
    async getRecentActivities(limit = 20) {
        const [recentOrders, recentTransactions] = await Promise.all([
            this.prisma.order.findMany({
                orderBy: { createdAt: 'desc' },
                take: limit,
                include: { user: true },
            }),
            this.prisma.transaction.findMany({
                orderBy: { createdAt: 'desc' },
                take: limit,
                include: { user: true },
            }),
        ]);
        return { recentOrders, recentTransactions };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map