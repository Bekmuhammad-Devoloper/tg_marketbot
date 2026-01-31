import { Controller, Get, Put, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':telegramId')
  @ApiOperation({ summary: 'Get user by Telegram ID' })
  async getUser(@Param('telegramId') telegramId: string) {
    return this.usersService.findByTelegramId(BigInt(telegramId));
  }

  @Put(':telegramId/language')
  @ApiOperation({ summary: 'Update user language' })
  async updateLanguage(
    @Param('telegramId') telegramId: string,
    @Body('languageCode') languageCode: string,
  ) {
    return this.usersService.updateLanguage(BigInt(telegramId), languageCode);
  }

  @Put(':telegramId/payment-method')
  @ApiOperation({ summary: 'Update user payment method' })
  async updatePaymentMethod(
    @Param('telegramId') telegramId: string,
    @Body('paymentMethod') paymentMethod: string,
  ) {
    return this.usersService.updatePaymentMethod(BigInt(telegramId), paymentMethod);
  }

  @Get(':telegramId/referral-stats')
  @ApiOperation({ summary: 'Get user referral statistics' })
  async getReferralStats(@Param('telegramId') telegramId: string) {
    const user = await this.usersService.findByTelegramId(BigInt(telegramId));
    if (!user) return null;
    return this.usersService.getReferralStats(user.id);
  }
}
