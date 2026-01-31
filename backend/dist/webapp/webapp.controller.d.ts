import { UsersService } from '../users/users.service';
import { OrdersService } from '../orders/orders.service';
import { PaymentsService } from '../payments/payments.service';
export declare class WebappController {
    private readonly usersService;
    private readonly ordersService;
    private readonly paymentsService;
    constructor(usersService: UsersService, ordersService: OrdersService, paymentsService: PaymentsService);
    private validateInitData;
    initWebapp(initData: string): Promise<{
        error: string;
        user?: undefined;
        referralStats?: undefined;
        prices?: undefined;
    } | {
        user: {
            id: number;
            telegramId: string;
            username: string | null;
            firstName: string | null;
            lastName: string | null;
            languageCode: string;
            paymentMethod: string;
            bonusStars: number;
            referralCode: string;
        };
        referralStats: {
            totalReferrals: number;
            activeReferrals: number;
            referralCode: string | undefined;
        };
        prices: {
            stars: Record<number, number>;
            premium: Record<number, number>;
        };
        error?: undefined;
    }>;
    updateLanguage(data: {
        telegramId: string;
        languageCode: string;
    }): Promise<{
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
    updatePaymentMethod(data: {
        telegramId: string;
        paymentMethod: string;
    }): Promise<{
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
    createOrder(data: {
        telegramId: string;
        type: 'stars' | 'premium';
        quantity: number;
        paymentMethod: string;
        recipientUsername?: string;
    }): Promise<{
        error: string;
        order?: undefined;
        paymentUrl?: undefined;
    } | {
        order: {
            id: number;
            orderId: string;
            type: string;
            quantity: number;
            amount: number;
            status: string;
            paymentMethod: string;
        };
        paymentUrl: string;
        error?: undefined;
    }>;
    getUserOrders(telegramId: string, page?: string): Promise<{
        orders: {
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
        }[];
        total: number;
        page: number;
        totalPages: number;
    } | {
        orders: never[];
        total: number;
    }>;
    getReferralInfo(telegramId: string): Promise<{
        error: string;
        referralCode?: undefined;
        referralLink?: undefined;
        stats?: undefined;
        bonusStars?: undefined;
    } | {
        referralCode: string;
        referralLink: string;
        stats: {
            totalReferrals: number;
            activeReferrals: number;
            referralCode: string | undefined;
        };
        bonusStars: number;
        error?: undefined;
    }>;
}
