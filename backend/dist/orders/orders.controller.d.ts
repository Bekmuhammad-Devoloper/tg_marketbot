import { OrdersService } from './orders.service';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    getPrices(): {
        stars: Record<number, number>;
        premium: Record<number, number>;
    };
    createOrder(data: {
        userId: number;
        type: 'stars' | 'premium';
        quantity: number;
        paymentMethod: string;
        recipientId?: string;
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
    getUserOrders(userId: string, page?: string, limit?: string): Promise<{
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
}
