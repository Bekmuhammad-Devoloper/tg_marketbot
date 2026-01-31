import { BonusService } from './bonus.service';
export declare class BonusController {
    private readonly bonusService;
    constructor(bonusService: BonusService);
    claimDailyBonus(data: {
        telegramId: string;
    }): Promise<{
        success: boolean;
        error?: string;
        bonusAmount?: number;
        streakDay?: number;
        nextBonusAt?: Date;
    }>;
    getStreakInfo(telegramId: string): Promise<{
        currentStreak: number;
        longestStreak: number;
        totalClaimed: number;
        canClaim: boolean;
        nextBonusAt: Date | null;
        nextBonusAmount: number;
    }>;
    getVipStatus(telegramId: string): Promise<{
        level: string;
        totalSpent: number;
        bonusPercent: number;
        nextLevel: string | null;
        amountToNextLevel: number | null;
    }>;
    usePromoCode(data: {
        telegramId: string;
        code: string;
    }): Promise<{
        success: boolean;
        error?: string;
        promo?: any;
    }>;
    validatePromoCode(data: {
        code: string;
        telegramId?: string;
    }): Promise<{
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
    createPromoCode(data: {
        code: string;
        type: 'stars' | 'premium' | 'discount';
        value: number;
        maxUses?: number;
        minPurchase?: number;
        expiresAt?: string;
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
