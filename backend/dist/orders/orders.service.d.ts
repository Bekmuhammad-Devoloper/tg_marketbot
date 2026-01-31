import { PrismaService } from '../prisma/prisma.service';
export declare const STARS_PRICES: Record<number, number>;
export declare const PREMIUM_PRICES: Record<number, number>;
export declare class OrdersService {
    private prisma;
    constructor(prisma: PrismaService);
    createOrder(data: {
        userId: number;
        type: 'stars' | 'premium';
        quantity: number;
        paymentMethod: string;
        recipientId?: bigint;
        recipientUsername?: string;
    }): Promise<{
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
    findByOrderId(orderId: string): Promise<({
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
    updateOrderStatus(orderId: string, status: string, paymentId?: string): Promise<{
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
    completeOrder(orderId: string): Promise<{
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
    }>;
    private processReferralBonus;
    getUserOrders(userId: number, page?: number, limit?: number): Promise<{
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
    }>;
    getAllOrders(page?: number, limit?: number, status?: string): Promise<{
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
    getOrderStatistics(): Promise<{
        totalOrders: number;
        todayOrders: number;
        pendingOrders: number;
        completedOrders: number;
        totalRevenue: number;
        todayRevenue: number;
    }>;
    private generateOrderId;
}
