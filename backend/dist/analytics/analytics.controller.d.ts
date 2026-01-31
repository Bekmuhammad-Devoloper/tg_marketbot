import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboardStats(): Promise<{
        users: {
            total: number;
            activeToday: number;
        };
        orders: {
            total: number;
            completed: number;
            pending: number;
        };
        revenue: {
            total: number;
            today: number;
        };
        contests: {
            total: number;
            active: number;
        };
    }>;
    updateDailyStats(): Promise<{
        success: boolean;
        date: Date;
    }>;
    getDailyStats(date?: string): Promise<{
        id: number;
        totalOrders: number;
        completedOrders: number;
        totalRevenue: number;
        date: Date;
        newUsers: number;
        gamesPlayed: number;
        gamesRevenue: number;
        activeUsers: number;
        starsOrders: number;
        premiumOrders: number;
    } | null>;
    getWeeklyStats(): Promise<{
        daily: {
            id: number;
            totalOrders: number;
            completedOrders: number;
            totalRevenue: number;
            date: Date;
            newUsers: number;
            gamesPlayed: number;
            gamesRevenue: number;
            activeUsers: number;
            starsOrders: number;
            premiumOrders: number;
        }[];
        totals: {
            newUsers: number;
            activeUsers: number;
            totalOrders: number;
            completedOrders: number;
            totalRevenue: number;
            gamesPlayed: number;
            gamesRevenue: number;
        };
    }>;
    getMonthlyStats(): Promise<{
        daily: {
            id: number;
            totalOrders: number;
            completedOrders: number;
            totalRevenue: number;
            date: Date;
            newUsers: number;
            gamesPlayed: number;
            gamesRevenue: number;
            activeUsers: number;
            starsOrders: number;
            premiumOrders: number;
        }[];
        totals: {
            newUsers: number;
            activeUsers: number;
            totalOrders: number;
            completedOrders: number;
            totalRevenue: number;
            gamesPlayed: number;
            gamesRevenue: number;
        };
    }>;
    getUserStats(telegramId: string): Promise<{
        user: {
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
        activity: {
            id: number;
            telegramId: bigint;
            createdAt: Date;
            action: string | null;
            longestStreak: number;
            lastActive: Date;
            totalActions: number;
            lastAction: string | null;
            dailyStreak: number;
            metadata: string | null;
        } | null;
        stats: {
            totalOrders: number;
            totalTransactions: number;
            spinGames: number;
            spinWinnings: number;
            lotteryGames: number;
            lotteryWinnings: number;
        };
    }>;
    updateUserActivity(telegramId: string, action?: string): Promise<{
        id: number;
        telegramId: bigint;
        createdAt: Date;
        action: string | null;
        longestStreak: number;
        lastActive: Date;
        totalActions: number;
        lastAction: string | null;
        dailyStreak: number;
        metadata: string | null;
    }>;
    getTopUsers(limit?: string): Promise<({
        _count: {
            orders: number;
        };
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
    })[]>;
    getRecentActivities(limit?: string): Promise<{
        recentOrders: ({
            user: {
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
            };
        } & {
            id: number;
            paymentMethod: string;
            createdAt: Date;
            updatedAt: Date;
            type: string;
            amount: number;
            orderId: string;
            userId: number;
            status: string;
            quantity: number;
            totalAmount: number;
            recipientId: bigint | null;
            recipientUsername: string | null;
            paymentId: string | null;
        })[];
        recentTransactions: ({
            user: {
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
            };
        } & {
            id: number;
            createdAt: Date;
            type: string;
            amount: number;
            description: string;
            orderId: string | null;
            userId: number;
        })[];
    }>;
}
