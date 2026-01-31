import { UsersService } from '../users/users.service';
import { OrdersService } from '../orders/orders.service';
export declare class AdminController {
    private readonly usersService;
    private readonly ordersService;
    constructor(usersService: UsersService, ordersService: OrdersService);
    getStats(): Promise<{
        users: {
            totalUsers: number;
            todayUsers: number;
            totalOrders: number;
            completedOrders: number;
            totalRevenue: number;
        };
        orders: {
            totalOrders: number;
            todayOrders: number;
            pendingOrders: number;
            completedOrders: number;
            totalRevenue: number;
            todayRevenue: number;
        };
    }>;
    getUsers(page?: string, limit?: string): Promise<{
        users: ({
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
        })[];
        total: number;
        page: number;
        totalPages: number;
    }>;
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
    banUser(telegramId: string, ban: boolean): Promise<{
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
    getOrders(page?: string, limit?: string, status?: string): Promise<{
        orders: ({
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
        total: number;
        page: number;
        totalPages: number;
    }>;
    getOrder(orderId: string): Promise<({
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
    }) | null>;
    updateOrderStatus(orderId: string, status: string): Promise<{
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
    }>;
}
