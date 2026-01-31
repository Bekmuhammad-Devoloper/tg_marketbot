import { PrismaService } from '../prisma/prisma.service';
export declare class BonusService {
    private prisma;
    constructor(prisma: PrismaService);
    claimDailyBonus(telegramId: bigint): Promise<{
        success: boolean;
        error?: string;
        bonusAmount?: number;
        streakDay?: number;
        nextBonusAt?: Date;
    }>;
    getStreakInfo(telegramId: bigint): Promise<{
        currentStreak: number;
        longestStreak: number;
        totalClaimed: number;
        canClaim: boolean;
        nextBonusAt: Date | null;
        nextBonusAmount: number;
    }>;
    getVipStatus(telegramId: bigint): Promise<{
        level: string;
        totalSpent: number;
        bonusPercent: number;
        nextLevel: string | null;
        amountToNextLevel: number | null;
    }>;
    updateVipOnPurchase(telegramId: bigint, amount: number): Promise<{
        level: string;
        bonusPercent: number;
        totalSpent: number;
    }>;
    private calculateVipLevel;
    private getNextVipLevel;
    private getAmountToNextLevel;
    createPromoCode(data: {
        code: string;
        type: 'stars' | 'premium' | 'discount';
        value: number;
        maxUses?: number;
        minPurchase?: number;
        expiresAt?: Date;
    }): Promise<{
        id: number;
        createdAt: Date;
        type: string;
        value: number;
        isActive: boolean;
        expiresAt: Date | null;
        code: string;
        maxUses: number;
        usedCount: number;
        minPurchase: number | null;
    }>;
    usePromoCode(telegramId: bigint, code: string): Promise<{
        success: boolean;
        error?: string;
        promo?: any;
    }>;
    validatePromoCode(code: string, telegramId?: bigint): Promise<{
        valid: boolean;
        error: string;
        promo?: undefined;
    } | {
        valid: boolean;
        promo: {
            id: number;
            createdAt: Date;
            type: string;
            value: number;
            isActive: boolean;
            expiresAt: Date | null;
            code: string;
            maxUses: number;
            usedCount: number;
            minPurchase: number | null;
        };
        error?: undefined;
    }>;
    getAllPromoCodes(): Promise<({
        _count: {
            usages: number;
        };
    } & {
        id: number;
        createdAt: Date;
        type: string;
        value: number;
        isActive: boolean;
        expiresAt: Date | null;
        code: string;
        maxUses: number;
        usedCount: number;
        minPurchase: number | null;
    })[]>;
    deactivatePromoCode(code: string): Promise<{
        id: number;
        createdAt: Date;
        type: string;
        value: number;
        isActive: boolean;
        expiresAt: Date | null;
        code: string;
        maxUses: number;
        usedCount: number;
        minPurchase: number | null;
    }>;
}
