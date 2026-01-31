import { Controller, Get, Post, Put, Param, Body, Query, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { UsersService } from '../users/users.service';
import { OrdersService, STARS_PRICES, PREMIUM_PRICES } from '../orders/orders.service';
import { PaymentsService } from '../payments/payments.service';
import * as crypto from 'crypto';

@ApiTags('WebApp')
@Controller('api/webapp')
export class WebappController {
  constructor(
    private readonly usersService: UsersService,
    private readonly ordersService: OrdersService,
    private readonly paymentsService: PaymentsService,
  ) {}

  // Validate Telegram WebApp init data
  private validateInitData(initData: string, botToken: string): boolean {
    try {
      const urlParams = new URLSearchParams(initData);
      const hash = urlParams.get('hash');
      urlParams.delete('hash');

      const dataCheckString = Array.from(urlParams.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');

      const secretKey = crypto
        .createHmac('sha256', 'WebAppData')
        .update(botToken)
        .digest();

      const calculatedHash = crypto
        .createHmac('sha256', secretKey)
        .update(dataCheckString)
        .digest('hex');

      return calculatedHash === hash;
    } catch {
      return false;
    }
  }

  @Get('init')
  @ApiOperation({ summary: 'Initialize webapp and get user data' })
  async initWebapp(@Headers('x-telegram-init-data') initData: string) {
    // In production, validate initData
    // For development, we'll skip validation
    
    try {
      const urlParams = new URLSearchParams(initData);
      const userParam = urlParams.get('user');
      
      if (!userParam) {
        return { error: 'User data not found' };
      }

      const telegramUser = JSON.parse(userParam);
      
      const user = await this.usersService.findOrCreate(BigInt(telegramUser.id), {
        username: telegramUser.username,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name,
        languageCode: telegramUser.language_code,
      });

      const referralStats = await this.usersService.getReferralStats(user.id);

      return {
        user: {
          id: user.id,
          telegramId: user.telegramId.toString(),
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          languageCode: user.languageCode,
          paymentMethod: user.paymentMethod,
          bonusStars: user.bonusStars,
          referralCode: user.referralCode,
        },
        referralStats,
        prices: {
          stars: STARS_PRICES,
          premium: PREMIUM_PRICES,
        },
      };
    } catch (error) {
      console.error('Init webapp error:', error);
      return { error: 'Failed to initialize' };
    }
  }

  @Put('user/language')
  @ApiOperation({ summary: 'Update user language' })
  async updateLanguage(
    @Body() data: { telegramId: string; languageCode: string },
  ) {
    return this.usersService.updateLanguage(
      BigInt(data.telegramId),
      data.languageCode,
    );
  }

  @Put('user/payment-method')
  @ApiOperation({ summary: 'Update user payment method' })
  async updatePaymentMethod(
    @Body() data: { telegramId: string; paymentMethod: string },
  ) {
    return this.usersService.updatePaymentMethod(
      BigInt(data.telegramId),
      data.paymentMethod,
    );
  }

  @Post('orders')
  @ApiOperation({ summary: 'Create order and get payment URL' })
  async createOrder(@Body() data: {
    telegramId: string;
    type: 'stars' | 'premium';
    quantity: number;
    paymentMethod: string;
    recipientUsername?: string;
  }) {
    const user = await this.usersService.findByTelegramId(BigInt(data.telegramId));
    if (!user) {
      return { error: 'User not found' };
    }

    const order = await this.ordersService.createOrder({
      userId: user.id,
      type: data.type,
      quantity: data.quantity,
      paymentMethod: data.paymentMethod,
      recipientUsername: data.recipientUsername,
    });

    // Generate payment URL
    const paymentUrl = data.paymentMethod === 'payme'
      ? this.paymentsService.generatePaymeUrl(order.orderId, order.amount)
      : this.paymentsService.generateClickUrl(order.orderId, order.amount);

    return {
      order: {
        id: order.id,
        orderId: order.orderId,
        type: order.type,
        quantity: order.quantity,
        amount: order.amount,
        status: order.status,
        paymentMethod: order.paymentMethod,
      },
      paymentUrl,
    };
  }

  @Get('orders/:telegramId')
  @ApiOperation({ summary: 'Get user orders' })
  async getUserOrders(
    @Param('telegramId') telegramId: string,
    @Query('page') page: string = '1',
  ) {
    const user = await this.usersService.findByTelegramId(BigInt(telegramId));
    if (!user) {
      return { orders: [], total: 0 };
    }

    return this.ordersService.getUserOrders(user.id, parseInt(page));
  }

  @Get('referral/:telegramId')
  @ApiOperation({ summary: 'Get referral info and stats' })
  async getReferralInfo(@Param('telegramId') telegramId: string) {
    const user = await this.usersService.findByTelegramId(BigInt(telegramId));
    if (!user) {
      return { error: 'User not found' };
    }

    const stats = await this.usersService.getReferralStats(user.id);
    
    return {
      referralCode: user.referralCode,
      referralLink: `https://t.me/tezstar_bot?start=${user.referralCode}`,
      stats,
      bonusStars: user.bonusStars,
    };
  }
}
