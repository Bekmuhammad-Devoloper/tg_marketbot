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
exports.BonusService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const DAILY_BONUS_AMOUNTS = [1, 2, 3, 4, 5, 7, 10];
const MAX_STREAK_BONUS = 15;
const VIP_LEVELS = {
    bronze: { minSpent: 0, bonusPercent: 0 },
    silver: { minSpent: 100000, bonusPercent: 5 },
    gold: { minSpent: 500000, bonusPercent: 10 },
    platinum: { minSpent: 1000000, bonusPercent: 15 },
};
let BonusService = class BonusService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async claimDailyBonus(telegramId) {
        const now = new Date();
        const todayStart = new Date(now.setHours(0, 0, 0, 0));
        const todayBonus = await this.prisma.dailyBonus.findFirst({
            where: {
                telegramId,
                claimedAt: { gte: todayStart },
            },
        });
        if (todayBonus) {
            const tomorrow = new Date(todayStart);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return {
                success: false,
                error: 'already_claimed',
                nextBonusAt: tomorrow,
            };
        }
        let streak = await this.prisma.userStreak.findUnique({
            where: { telegramId },
        });
        if (!streak) {
            streak = await this.prisma.userStreak.create({
                data: { telegramId, currentStreak: 0 },
            });
        }
        const yesterday = new Date(todayStart);
        yesterday.setDate(yesterday.getDate() - 1);
        let newStreak = 1;
        if (streak.lastClaimDate) {
            const lastClaim = new Date(streak.lastClaimDate);
            lastClaim.setHours(0, 0, 0, 0);
            if (lastClaim.getTime() === yesterday.getTime()) {
                newStreak = streak.currentStreak + 1;
            }
        }
        const streakIndex = Math.min(newStreak - 1, DAILY_BONUS_AMOUNTS.length - 1);
        const bonusAmount = newStreak > 7 ? MAX_STREAK_BONUS : DAILY_BONUS_AMOUNTS[streakIndex];
        await this.prisma.dailyBonus.create({
            data: {
                telegramId,
                streakDay: newStreak,
                bonusAmount,
            },
        });
        await this.prisma.userStreak.update({
            where: { telegramId },
            data: {
                currentStreak: newStreak,
                longestStreak: Math.max(streak.longestStreak, newStreak),
                lastClaimDate: new Date(),
                totalClaimed: { increment: bonusAmount },
            },
        });
        await this.prisma.user.update({
            where: { telegramId },
            data: { bonusStars: { increment: bonusAmount } },
        });
        const user = await this.prisma.user.findUnique({ where: { telegramId } });
        if (user) {
            await this.prisma.transaction.create({
                data: {
                    userId: user.id,
                    type: 'daily_bonus',
                    amount: bonusAmount,
                    description: `Kunlik bonus (${newStreak}-kun streak)`,
                },
            });
        }
        const tomorrow = new Date(todayStart);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return {
            success: true,
            bonusAmount,
            streakDay: newStreak,
            nextBonusAt: tomorrow,
        };
    }
    async getStreakInfo(telegramId) {
        const streak = await this.prisma.userStreak.findUnique({
            where: { telegramId },
        });
        const now = new Date();
        const todayStart = new Date(now.setHours(0, 0, 0, 0));
        const todayBonus = await this.prisma.dailyBonus.findFirst({
            where: {
                telegramId,
                claimedAt: { gte: todayStart },
            },
        });
        const canClaim = !todayBonus;
        const tomorrow = new Date(todayStart);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return {
            currentStreak: streak?.currentStreak || 0,
            longestStreak: streak?.longestStreak || 0,
            totalClaimed: streak?.totalClaimed || 0,
            canClaim,
            nextBonusAt: canClaim ? null : tomorrow,
            nextBonusAmount: canClaim
                ? DAILY_BONUS_AMOUNTS[Math.min((streak?.currentStreak || 0), DAILY_BONUS_AMOUNTS.length - 1)]
                : DAILY_BONUS_AMOUNTS[Math.min((streak?.currentStreak || 0) + 1, DAILY_BONUS_AMOUNTS.length - 1)],
        };
    }
    async getVipStatus(telegramId) {
        let vip = await this.prisma.vipStatus.findUnique({
            where: { telegramId },
        });
        if (!vip) {
            vip = await this.prisma.vipStatus.create({
                data: { telegramId },
            });
        }
        return {
            level: vip.level,
            totalSpent: vip.totalSpent,
            bonusPercent: vip.bonusPercent,
            nextLevel: this.getNextVipLevel(vip.level),
            amountToNextLevel: this.getAmountToNextLevel(vip.totalSpent),
        };
    }
    async updateVipOnPurchase(telegramId, amount) {
        let vip = await this.prisma.vipStatus.findUnique({
            where: { telegramId },
        });
        if (!vip) {
            vip = await this.prisma.vipStatus.create({
                data: { telegramId },
            });
        }
        const newTotalSpent = vip.totalSpent + amount;
        const newLevel = this.calculateVipLevel(newTotalSpent);
        const bonusPercent = VIP_LEVELS[newLevel].bonusPercent;
        await this.prisma.vipStatus.update({
            where: { telegramId },
            data: {
                totalSpent: newTotalSpent,
                level: newLevel,
                bonusPercent,
            },
        });
        return { level: newLevel, bonusPercent, totalSpent: newTotalSpent };
    }
    calculateVipLevel(totalSpent) {
        if (totalSpent >= VIP_LEVELS.platinum.minSpent)
            return 'platinum';
        if (totalSpent >= VIP_LEVELS.gold.minSpent)
            return 'gold';
        if (totalSpent >= VIP_LEVELS.silver.minSpent)
            return 'silver';
        return 'bronze';
    }
    getNextVipLevel(currentLevel) {
        const levels = ['bronze', 'silver', 'gold', 'platinum'];
        const currentIndex = levels.indexOf(currentLevel);
        return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null;
    }
    getAmountToNextLevel(totalSpent) {
        if (totalSpent >= VIP_LEVELS.platinum.minSpent)
            return null;
        if (totalSpent >= VIP_LEVELS.gold.minSpent)
            return VIP_LEVELS.platinum.minSpent - totalSpent;
        if (totalSpent >= VIP_LEVELS.silver.minSpent)
            return VIP_LEVELS.gold.minSpent - totalSpent;
        return VIP_LEVELS.silver.minSpent - totalSpent;
    }
    async createPromoCode(data) {
        return this.prisma.promoCode.create({
            data: {
                code: data.code.toUpperCase(),
                type: data.type,
                value: data.value,
                maxUses: data.maxUses || 1,
                minPurchase: data.minPurchase,
                expiresAt: data.expiresAt,
            },
        });
    }
    async usePromoCode(telegramId, code) {
        const promo = await this.prisma.promoCode.findUnique({
            where: { code: code.toUpperCase() },
        });
        if (!promo) {
            return { success: false, error: 'promo_not_found' };
        }
        if (!promo.isActive) {
            return { success: false, error: 'promo_inactive' };
        }
        if (promo.expiresAt && new Date() > promo.expiresAt) {
            return { success: false, error: 'promo_expired' };
        }
        if (promo.usedCount >= promo.maxUses) {
            return { success: false, error: 'promo_max_uses' };
        }
        const existingUsage = await this.prisma.promoUsage.findUnique({
            where: {
                promoId_telegramId: { promoId: promo.id, telegramId },
            },
        });
        if (existingUsage) {
            return { success: false, error: 'promo_already_used' };
        }
        await this.prisma.promoUsage.create({
            data: {
                promoId: promo.id,
                telegramId,
            },
        });
        await this.prisma.promoCode.update({
            where: { id: promo.id },
            data: { usedCount: { increment: 1 } },
        });
        if (promo.type === 'stars') {
            await this.prisma.user.update({
                where: { telegramId },
                data: { bonusStars: { increment: promo.value } },
            });
            const user = await this.prisma.user.findUnique({ where: { telegramId } });
            if (user) {
                await this.prisma.transaction.create({
                    data: {
                        userId: user.id,
                        type: 'promo_code',
                        amount: promo.value,
                        description: `Promo kod: ${promo.code}`,
                    },
                });
            }
        }
        return { success: true, promo };
    }
    async validatePromoCode(code, telegramId) {
        const promo = await this.prisma.promoCode.findUnique({
            where: { code: code.toUpperCase() },
        });
        if (!promo) {
            return { valid: false, error: 'not_found' };
        }
        if (!promo.isActive) {
            return { valid: false, error: 'inactive' };
        }
        if (promo.expiresAt && new Date() > promo.expiresAt) {
            return { valid: false, error: 'expired' };
        }
        if (promo.usedCount >= promo.maxUses) {
            return { valid: false, error: 'max_uses' };
        }
        if (telegramId) {
            const existingUsage = await this.prisma.promoUsage.findUnique({
                where: {
                    promoId_telegramId: { promoId: promo.id, telegramId },
                },
            });
            if (existingUsage) {
                return { valid: false, error: 'already_used' };
            }
        }
        return { valid: true, promo };
    }
    async getAllPromoCodes() {
        return this.prisma.promoCode.findMany({
            orderBy: { createdAt: 'desc' },
            include: { _count: { select: { usages: true } } },
        });
    }
    async deactivatePromoCode(code) {
        return this.prisma.promoCode.update({
            where: { code: code.toUpperCase() },
            data: { isActive: false },
        });
    }
};
exports.BonusService = BonusService;
exports.BonusService = BonusService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BonusService);
//# sourceMappingURL=bonus.service.js.map