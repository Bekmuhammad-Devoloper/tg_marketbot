import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';

// Prices configuration
export const STARS_PRICES: Record<number, number> = {
  50: 8000,
  100: 15000,
  250: 35000,
  500: 65000,
  1000: 120000,
};

export const PREMIUM_PRICES: Record<number, number> = {
  1: 65000,   // 1 month
  3: 180000,  // 3 months
  6: 330000,  // 6 months
  12: 600000, // 12 months
};

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(data: {
    userId: number;
    type: 'stars' | 'premium';
    quantity: number;
    paymentMethod: string;
    recipientId?: bigint;
    recipientUsername?: string;
  }) {
    const prices = data.type === 'stars' ? STARS_PRICES : PREMIUM_PRICES;
    const amount = prices[data.quantity];

    if (!amount) {
      throw new Error('Invalid quantity');
    }

    const orderId = this.generateOrderId();

    return this.prisma.order.create({
      data: {
        orderId,
        userId: data.userId,
        type: data.type,
        quantity: data.quantity,
        amount,
        paymentMethod: data.paymentMethod,
        recipientId: data.recipientId,
        recipientUsername: data.recipientUsername,
      },
    });
  }

  async findByOrderId(orderId: string) {
    return this.prisma.order.findUnique({
      where: { orderId },
      include: { user: true },
    });
  }

  async updateOrderStatus(orderId: string, status: string, paymentId?: string) {
    return this.prisma.order.update({
      where: { orderId },
      data: { 
        status,
        paymentId,
      },
    });
  }

  async completeOrder(orderId: string) {
    const order = await this.prisma.order.update({
      where: { orderId },
      data: { status: 'completed' },
      include: { user: true },
    });

    // Add transaction record
    await this.prisma.transaction.create({
      data: {
        userId: order.userId,
        type: 'purchase',
        amount: order.amount,
        description: `${order.type === 'stars' ? order.quantity + ' Stars' : order.quantity + ' oy Premium'} sotib olindi`,
        orderId: order.orderId,
      },
    });

    // Process referral bonus if user was referred
    if (order.user.referredById) {
      await this.processReferralBonus(order);
    }

    return order;
  }

  private async processReferralBonus(order: any) {
    const referrer = await this.prisma.user.findUnique({
      where: { id: order.user.referredById },
    });

    if (!referrer) return;

    let bonusAmount = 0;
    let description = '';

    if (order.type === 'premium') {
      bonusAmount = 15; // 15 Stars for Premium referral
      description = `Premium referral bonus - ${order.user.firstName || order.user.username}`;
    } else if (order.type === 'stars' && order.quantity >= 100) {
      bonusAmount = Math.floor(order.quantity / 100) * 5; // 5 Stars per 100 Stars purchase
      description = `Stars referral bonus - ${order.user.firstName || order.user.username}`;
    }

    if (bonusAmount > 0) {
      await this.prisma.user.update({
        where: { id: referrer.id },
        data: { bonusStars: { increment: bonusAmount } },
      });

      await this.prisma.transaction.create({
        data: {
          userId: referrer.id,
          type: 'referral_bonus',
          amount: bonusAmount,
          description,
          orderId: order.orderId,
        },
      });
    }
  }

  async getUserOrders(userId: number, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);

    return {
      orders,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllOrders(page: number = 1, limit: number = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where = status ? { status } : {};

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: true },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      orders,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getOrderStatistics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      pendingOrders,
      completedOrders,
      totalRevenue,
      todayRevenue,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { createdAt: { gte: today } } }),
      this.prisma.order.count({ where: { status: 'pending' } }),
      this.prisma.order.count({ where: { status: 'completed' } }),
      this.prisma.order.aggregate({
        where: { status: 'completed' },
        _sum: { amount: true },
      }),
      this.prisma.order.aggregate({
        where: { status: 'completed', createdAt: { gte: today } },
        _sum: { amount: true },
      }),
    ]);

    return {
      totalOrders,
      todayOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: totalRevenue._sum.amount || 0,
      todayRevenue: todayRevenue._sum.amount || 0,
    };
  }

  private generateOrderId(): string {
    const timestamp = Date.now().toString(36);
    const random = uuidv4().substring(0, 6);
    return `TS${timestamp}${random}`.toUpperCase();
  }
}
