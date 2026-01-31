import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Kunlik bonus miqdorlari (streak bo'yicha)
const DAILY_BONUS_AMOUNTS = [1, 2, 3, 4, 5, 7, 10]; // 1-7 kun
const MAX_STREAK_BONUS = 15; // 7+ kun

// VIP darajalari
const VIP_LEVELS = {
  bronze: { minSpent: 0, bonusPercent: 0 },
  silver: { minSpent: 100000, bonusPercent: 5 },
  gold: { minSpent: 500000, bonusPercent: 10 },
  platinum: { minSpent: 1000000, bonusPercent: 15 },
};

@Injectable()
export class BonusService {
  constructor(private prisma: PrismaService) {}

  // ============== KUNLIK BONUS ==============

  // Kunlik bonus olish
  async claimDailyBonus(telegramId: bigint): Promise<{
    success: boolean;
    error?: string;
    bonusAmount?: number;
    streakDay?: number;
    nextBonusAt?: Date;
  }> {
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));

    // Bugun olganmi tekshirish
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

    // Streak olish yoki yaratish
    let streak = await this.prisma.userStreak.findUnique({
      where: { telegramId },
    });

    if (!streak) {
      streak = await this.prisma.userStreak.create({
        data: { telegramId, currentStreak: 0 },
      });
    }

    // Streak davom etyaptimi tekshirish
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

    // Bonus miqdorini hisoblash
    const streakIndex = Math.min(newStreak - 1, DAILY_BONUS_AMOUNTS.length - 1);
    const bonusAmount = newStreak > 7 ? MAX_STREAK_BONUS : DAILY_BONUS_AMOUNTS[streakIndex];

    // Bonusni saqlash
    await this.prisma.dailyBonus.create({
      data: {
        telegramId,
        streakDay: newStreak,
        bonusAmount,
      },
    });

    // Streak yangilash
    await this.prisma.userStreak.update({
      where: { telegramId },
      data: {
        currentStreak: newStreak,
        longestStreak: Math.max(streak.longestStreak, newStreak),
        lastClaimDate: new Date(),
        totalClaimed: { increment: bonusAmount },
      },
    });

    // Foydalanuvchi balansini yangilash
    await this.prisma.user.update({
      where: { telegramId },
      data: { bonusStars: { increment: bonusAmount } },
    });

    // Transaction yaratish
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

  // Streak ma'lumotlarini olish
  async getStreakInfo(telegramId: bigint) {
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

  // ============== VIP TIZIMI ==============

  // VIP statusini olish
  async getVipStatus(telegramId: bigint) {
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

  // Xarid qilinganda VIP yangilash
  async updateVipOnPurchase(telegramId: bigint, amount: number) {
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
    const bonusPercent = VIP_LEVELS[newLevel as keyof typeof VIP_LEVELS].bonusPercent;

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

  private calculateVipLevel(totalSpent: number): string {
    if (totalSpent >= VIP_LEVELS.platinum.minSpent) return 'platinum';
    if (totalSpent >= VIP_LEVELS.gold.minSpent) return 'gold';
    if (totalSpent >= VIP_LEVELS.silver.minSpent) return 'silver';
    return 'bronze';
  }

  private getNextVipLevel(currentLevel: string): string | null {
    const levels = ['bronze', 'silver', 'gold', 'platinum'];
    const currentIndex = levels.indexOf(currentLevel);
    return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null;
  }

  private getAmountToNextLevel(totalSpent: number): number | null {
    if (totalSpent >= VIP_LEVELS.platinum.minSpent) return null;
    if (totalSpent >= VIP_LEVELS.gold.minSpent) return VIP_LEVELS.platinum.minSpent - totalSpent;
    if (totalSpent >= VIP_LEVELS.silver.minSpent) return VIP_LEVELS.gold.minSpent - totalSpent;
    return VIP_LEVELS.silver.minSpent - totalSpent;
  }

  // ============== PROMO KODLAR ==============

  // Promo kod yaratish
  async createPromoCode(data: {
    code: string;
    type: 'stars' | 'premium' | 'discount';
    value: number;
    maxUses?: number;
    minPurchase?: number;
    expiresAt?: Date;
  }) {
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

  // Promo kod ishlatish
  async usePromoCode(telegramId: bigint, code: string): Promise<{
    success: boolean;
    error?: string;
    promo?: any;
  }> {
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

    // Oldin ishlatganmi tekshirish
    const existingUsage = await this.prisma.promoUsage.findUnique({
      where: {
        promoId_telegramId: { promoId: promo.id, telegramId },
      },
    });

    if (existingUsage) {
      return { success: false, error: 'promo_already_used' };
    }

    // Promo koddan foydalanish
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

    // Agar stars yoki premium bo'lsa, darhol berish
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

  // Promo kod tekshirish (ishlatmasdan)
  async validatePromoCode(code: string, telegramId?: bigint) {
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

  // Barcha promo kodlar (admin)
  async getAllPromoCodes() {
    return this.prisma.promoCode.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { usages: true } } },
    });
  }

  // Promo kodni o'chirish
  async deactivatePromoCode(code: string) {
    return this.prisma.promoCode.update({
      where: { code: code.toUpperCase() },
      data: { isActive: false },
    });
  }
}
