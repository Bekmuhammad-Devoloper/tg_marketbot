import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getUser(telegramId: string): Promise<({
        referredBy: {
            id: number;
            telegramId: bigint;
            referralCode: string;
            username: string | null;
            firstName: string | null;
            lastName: string | null;
            languageCode: string;
            paymentMethod: string;
            bonusStars: number;
            isAdmin: boolean;
            isBanned: boolean;
            referredById: number | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        referrals: {
            id: number;
            telegramId: bigint;
            referralCode: string;
            username: string | null;
            firstName: string | null;
            lastName: string | null;
            languageCode: string;
            paymentMethod: string;
            bonusStars: number;
            isAdmin: boolean;
            isBanned: boolean;
            referredById: number | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    } & {
        id: number;
        telegramId: bigint;
        referralCode: string;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        languageCode: string;
        paymentMethod: string;
        bonusStars: number;
        isAdmin: boolean;
        isBanned: boolean;
        referredById: number | null;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    updateLanguage(telegramId: string, languageCode: string): Promise<{
        id: number;
        telegramId: bigint;
        referralCode: string;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        languageCode: string;
        paymentMethod: string;
        bonusStars: number;
        isAdmin: boolean;
        isBanned: boolean;
        referredById: number | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updatePaymentMethod(telegramId: string, paymentMethod: string): Promise<{
        id: number;
        telegramId: bigint;
        referralCode: string;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        languageCode: string;
        paymentMethod: string;
        bonusStars: number;
        isAdmin: boolean;
        isBanned: boolean;
        referredById: number | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getReferralStats(telegramId: string): Promise<{
        totalReferrals: number;
        activeReferrals: number;
        referralCode: string | undefined;
    } | null>;
}
