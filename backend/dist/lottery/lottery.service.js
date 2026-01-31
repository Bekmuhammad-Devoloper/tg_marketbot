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
exports.LotteryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const SPIN_WHEEL_PRIZES = [
    { id: 1, type: 'stars', value: 1, probability: 30 },
    { id: 2, type: 'stars', value: 2, probability: 25 },
    { id: 3, type: 'stars', value: 5, probability: 15 },
    { id: 4, type: 'stars', value: 10, probability: 10 },
    { id: 5, type: 'stars', value: 25, probability: 8 },
    { id: 6, type: 'stars', value: 50, probability: 5 },
    { id: 7, type: 'stars', value: 100, probability: 3 },
    { id: 8, type: 'jackpot', value: 500, probability: 2 },
    { id: 9, type: 'nothing', value: 0, probability: 2 },
];
const LUCKY_NUMBER_PRIZES = {
    exact: 100,
    close1: 10,
    close5: 2,
};
let LotteryService = class LotteryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async spinWheel(telegramId, betAmount) {
        const user = await this.prisma.user.findUnique({
            where: { telegramId },
        });
        if (!user) {
            return { success: false, error: 'user_not_found' };
        }
        if (user.bonusStars < betAmount) {
            return { success: false, error: 'insufficient_balance' };
        }
        await this.prisma.user.update({
            where: { telegramId },
            data: { bonusStars: { decrement: betAmount } },
        });
        const prize = this.selectPrize(SPIN_WHEEL_PRIZES);
        let winAmount = 0;
        if (prize.type === 'stars') {
            winAmount = prize.value;
        }
        else if (prize.type === 'jackpot') {
            winAmount = prize.value;
        }
        if (winAmount > 0) {
            await this.prisma.user.update({
                where: { telegramId },
                data: { bonusStars: { increment: winAmount } },
            });
        }
        await this.prisma.spinWheel.create({
            data: {
                telegramId,
                betAmount,
                prizeType: prize.type,
                prizeValue: prize.value,
                winAmount,
            },
        });
        if (winAmount > 0) {
            await this.prisma.transaction.create({
                data: {
                    userId: user.id,
                    type: 'spin_win',
                    amount: winAmount,
                    description: `G'ildirak yutug'i: ${winAmount} stars`,
                },
            });
        }
        const updatedUser = await this.prisma.user.findUnique({
            where: { telegramId },
        });
        return {
            success: true,
            prize: { type: prize.type, value: prize.value },
            winAmount,
            newBalance: updatedUser?.bonusStars || 0,
        };
    }
    selectPrize(prizes) {
        const totalProbability = prizes.reduce((sum, p) => sum + p.probability, 0);
        const random = Math.random() * totalProbability;
        let cumulative = 0;
        for (const prize of prizes) {
            cumulative += prize.probability;
            if (random <= cumulative) {
                return prize;
            }
        }
        return prizes[prizes.length - 1];
    }
    async getSpinWheelStats(telegramId) {
        const spins = await this.prisma.spinWheel.findMany({
            where: { telegramId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        const totalSpins = spins.length;
        const totalBet = spins.reduce((sum, s) => sum + s.betAmount, 0);
        const totalWon = spins.reduce((sum, s) => sum + s.winAmount, 0);
        return {
            totalSpins,
            totalBet,
            totalWon,
            profit: totalWon - totalBet,
            lastSpins: spins.slice(0, 10),
        };
    }
    async playLottery(telegramId, chosenNumber, betAmount) {
        if (chosenNumber < 1 || chosenNumber > 100) {
            return { success: false, error: 'invalid_number' };
        }
        if (betAmount < 1) {
            return { success: false, error: 'min_bet_1' };
        }
        const user = await this.prisma.user.findUnique({
            where: { telegramId },
        });
        if (!user) {
            return { success: false, error: 'user_not_found' };
        }
        if (user.bonusStars < betAmount) {
            return { success: false, error: 'insufficient_balance' };
        }
        await this.prisma.user.update({
            where: { telegramId },
            data: { bonusStars: { decrement: betAmount } },
        });
        const luckyNumber = Math.floor(Math.random() * 100) + 1;
        const diff = Math.abs(chosenNumber - luckyNumber);
        let multiplier = 0;
        let result = 'lose';
        if (diff === 0) {
            multiplier = LUCKY_NUMBER_PRIZES.exact;
            result = 'jackpot';
        }
        else if (diff <= 1) {
            multiplier = LUCKY_NUMBER_PRIZES.close1;
            result = 'close';
        }
        else if (diff <= 5) {
            multiplier = LUCKY_NUMBER_PRIZES.close5;
            result = 'near';
        }
        const winAmount = betAmount * multiplier;
        if (winAmount > 0) {
            await this.prisma.user.update({
                where: { telegramId },
                data: { bonusStars: { increment: winAmount } },
            });
        }
        await this.prisma.lotteryGame.create({
            data: {
                telegramId,
                gameType: 'lucky_number',
                betAmount,
                chosenNumber,
                resultNumber: luckyNumber,
                winAmount,
                isWin: winAmount > 0,
            },
        });
        if (winAmount > 0) {
            await this.prisma.transaction.create({
                data: {
                    userId: user.id,
                    type: 'lottery_win',
                    amount: winAmount,
                    description: `Lucky Number yutug'i: ${winAmount} stars (x${multiplier})`,
                },
            });
        }
        const updatedUser = await this.prisma.user.findUnique({
            where: { telegramId },
        });
        return {
            success: true,
            luckyNumber,
            result,
            winAmount,
            multiplier,
            newBalance: updatedUser?.bonusStars || 0,
        };
    }
    async getLotteryStats(telegramId) {
        const games = await this.prisma.lotteryGame.findMany({
            where: { telegramId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        const totalGames = games.length;
        const wins = games.filter(g => g.isWin).length;
        const totalBet = games.reduce((sum, g) => sum + g.betAmount, 0);
        const totalWon = games.reduce((sum, g) => sum + g.winAmount, 0);
        return {
            totalGames,
            wins,
            losses: totalGames - wins,
            winRate: totalGames > 0 ? (wins / totalGames * 100).toFixed(1) : 0,
            totalBet,
            totalWon,
            profit: totalWon - totalBet,
            lastGames: games.slice(0, 10),
        };
    }
    async getLeaderboard(gameType, limit = 10) {
        if (gameType === 'spin') {
            const stats = await this.prisma.spinWheel.groupBy({
                by: ['telegramId'],
                _sum: { totalWon: true },
                orderBy: { _sum: { totalWon: 'desc' } },
                take: limit,
            });
            return Promise.all(stats.map(async (s) => {
                const user = await this.prisma.user.findUnique({
                    where: { telegramId: s.telegramId },
                });
                return {
                    telegramId: s.telegramId.toString(),
                    username: user?.username || 'Anonymous',
                    firstName: user?.firstName || '',
                    totalWon: s._sum.totalWon || 0,
                };
            }));
        }
        if (gameType === 'lottery') {
            const stats = await this.prisma.lotteryGame.groupBy({
                by: ['telegramId'],
                _sum: { winAmount: true },
                orderBy: { _sum: { winAmount: 'desc' } },
                take: limit,
            });
            return Promise.all(stats.map(async (s) => {
                const user = await this.prisma.user.findUnique({
                    where: { telegramId: s.telegramId },
                });
                return {
                    telegramId: s.telegramId.toString(),
                    username: user?.username || 'Anonymous',
                    firstName: user?.firstName || '',
                    totalWon: s._sum.winAmount || 0,
                };
            }));
        }
        const spinStats = await this.prisma.spinWheel.groupBy({
            by: ['telegramId'],
            _sum: { totalWon: true },
        });
        const lotteryStats = await this.prisma.lotteryGame.groupBy({
            by: ['telegramId'],
            _sum: { winAmount: true },
        });
        const combined = new Map();
        spinStats.forEach((s) => {
            const key = s.telegramId.toString();
            combined.set(key, (combined.get(key) || 0) + (s._sum.totalWon || 0));
        });
        lotteryStats.forEach((s) => {
            const key = s.telegramId.toString();
            combined.set(key, (combined.get(key) || 0) + (s._sum.winAmount || 0));
        });
        const sorted = Array.from(combined.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit);
        return Promise.all(sorted.map(async ([telegramId, totalWon]) => {
            const user = await this.prisma.user.findUnique({
                where: { telegramId: BigInt(telegramId) },
            });
            return {
                telegramId,
                username: user?.username || 'Anonymous',
                firstName: user?.firstName || '',
                totalWon,
            };
        }));
    }
    async getGameStats() {
        const now = new Date();
        const todayStart = new Date(now.setHours(0, 0, 0, 0));
        const [totalSpins, todaySpins, totalLottery, todayLottery, spinProfit, lotteryProfit,] = await Promise.all([
            this.prisma.spinWheel.count(),
            this.prisma.spinWheel.count({ where: { createdAt: { gte: todayStart } } }),
            this.prisma.lotteryGame.count(),
            this.prisma.lotteryGame.count({ where: { createdAt: { gte: todayStart } } }),
            this.prisma.spinWheel.aggregate({
                _sum: { betAmount: true, winAmount: true },
            }),
            this.prisma.lotteryGame.aggregate({
                _sum: { betAmount: true, winAmount: true },
            }),
        ]);
        return {
            spin: {
                totalGames: totalSpins,
                todayGames: todaySpins,
                totalBet: spinProfit._sum?.betAmount || 0,
                totalWon: spinProfit._sum?.winAmount || 0,
                houseProfit: (spinProfit._sum?.betAmount || 0) - (spinProfit._sum?.winAmount || 0),
            },
            lottery: {
                totalGames: totalLottery,
                todayGames: todayLottery,
                totalBet: lotteryProfit._sum?.betAmount || 0,
                totalWon: lotteryProfit._sum?.winAmount || 0,
                houseProfit: (lotteryProfit._sum?.betAmount || 0) - (lotteryProfit._sum?.winAmount || 0),
            },
        };
    }
};
exports.LotteryService = LotteryService;
exports.LotteryService = LotteryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LotteryService);
//# sourceMappingURL=lottery.service.js.map