import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOrCreate(telegramId: bigint, data: {
    username?: string;
    firstName?: string;
    lastName?: string;
    languageCode?: string;
    referralCode?: string;
  }) {
    let user = await this.prisma.user.findUnique({
      where: { telegramId },
      include: {
        referrals: true,
        referredBy: true,
      },
    });

    if (!user) {
      // Generate unique referral code
      const referralCode = this.generateReferralCode();
      
      // Check if referred by someone
      let referredById: number | undefined;
      if (data.referralCode) {
        const referrer = await this.prisma.user.findUnique({
          where: { referralCode: data.referralCode },
        });
        if (referrer) {
          referredById = referrer.id;
        }
      }

      user = await this.prisma.user.create({
        data: {
          telegramId,
          username: data.username,
          firstName: data.firstName,
          lastName: data.lastName,
          languageCode: data.languageCode || 'uz',
          referralCode,
          referredById,
        },
        include: {
          referrals: true,
          referredBy: true,
        },
      });
    } else {
      // Update user info
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          username: data.username,
          firstName: data.firstName,
          lastName: data.lastName,
        },
        include: {
          referrals: true,
          referredBy: true,
        },
      });
    }

    return user;
  }

  async findByTelegramId(telegramId: bigint) {
    return this.prisma.user.findUnique({
      where: { telegramId },
      include: {
        referrals: true,
        referredBy: true,
      },
    });
  }

  async findById(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        referrals: true,
        referredBy: true,
      },
    });
  }

  async findByReferralCode(referralCode: string) {
    return this.prisma.user.findUnique({
      where: { referralCode },
    });
  }

  async updateLanguage(telegramId: bigint, languageCode: string) {
    return this.prisma.user.update({
      where: { telegramId },
      data: { languageCode },
    });
  }

  async updatePaymentMethod(telegramId: bigint, paymentMethod: string) {
    return this.prisma.user.update({
      where: { telegramId },
      data: { paymentMethod },
    });
  }

  async addBonusStars(userId: number, amount: number, description: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        bonusStars: { increment: amount },
      },
    });

    await this.prisma.transaction.create({
      data: {
        userId,
        type: 'referral_bonus',
        amount,
        description,
      },
    });
  }

  async getReferralStats(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        referrals: {
          include: {
            orders: {
              where: { status: 'completed' },
            },
          },
        },
      },
    });

    const totalReferrals = user?.referrals.length || 0;
    const activeReferrals = user?.referrals.filter(r => r.orders.length > 0).length || 0;

    return {
      totalReferrals,
      activeReferrals,
      referralCode: user?.referralCode,
    };
  }

  async getAllUsers(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          referrals: true,
          orders: true,
        },
      }),
      this.prisma.user.count(),
    ]);

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async banUser(telegramId: bigint, ban: boolean) {
    return this.prisma.user.update({
      where: { telegramId },
      data: { isBanned: ban },
    });
  }

  async getStatistics() {
    const [totalUsers, todayUsers, totalOrders, completedOrders] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: 'completed' } }),
    ]);

    const totalRevenue = await this.prisma.order.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true },
    });

    return {
      totalUsers,
      todayUsers,
      totalOrders,
      completedOrders,
      totalRevenue: totalRevenue._sum.amount || 0,
    };
  }

  private generateReferralCode(): string {
    return uuidv4().substring(0, 8).toUpperCase();
  }
}
