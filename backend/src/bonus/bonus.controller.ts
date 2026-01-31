import { Controller, Get, Post, Put, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BonusService } from './bonus.service';

@ApiTags('Bonus')
@Controller('api/bonus')
export class BonusController {
  constructor(private readonly bonusService: BonusService) {}

  // ============== KUNLIK BONUS ==============

  @Post('daily/claim')
  @ApiOperation({ summary: 'Claim daily bonus' })
  async claimDailyBonus(@Body() data: { telegramId: string }) {
    return this.bonusService.claimDailyBonus(BigInt(data.telegramId));
  }

  @Get('daily/streak/:telegramId')
  @ApiOperation({ summary: 'Get streak info' })
  async getStreakInfo(@Param('telegramId') telegramId: string) {
    return this.bonusService.getStreakInfo(BigInt(telegramId));
  }

  // ============== VIP ==============

  @Get('vip/:telegramId')
  @ApiOperation({ summary: 'Get VIP status' })
  async getVipStatus(@Param('telegramId') telegramId: string) {
    return this.bonusService.getVipStatus(BigInt(telegramId));
  }

  // ============== PROMO KODLAR ==============

  @Post('promo/use')
  @ApiOperation({ summary: 'Use promo code' })
  async usePromoCode(@Body() data: { telegramId: string; code: string }) {
    return this.bonusService.usePromoCode(BigInt(data.telegramId), data.code);
  }

  @Post('promo/validate')
  @ApiOperation({ summary: 'Validate promo code' })
  async validatePromoCode(@Body() data: { code: string; telegramId?: string }) {
    return this.bonusService.validatePromoCode(
      data.code,
      data.telegramId ? BigInt(data.telegramId) : undefined,
    );
  }

  @Post('promo')
  @ApiOperation({ summary: 'Create promo code (Admin)' })
  async createPromoCode(@Body() data: {
    code: string;
    type: 'stars' | 'premium' | 'discount';
    value: number;
    maxUses?: number;
    minPurchase?: number;
    expiresAt?: string;
  }) {
    return this.bonusService.createPromoCode({
      ...data,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
    });
  }

  @Get('promo/all')
  @ApiOperation({ summary: 'Get all promo codes (Admin)' })
  async getAllPromoCodes() {
    return this.bonusService.getAllPromoCodes();
  }

  @Put('promo/:code/deactivate')
  @ApiOperation({ summary: 'Deactivate promo code (Admin)' })
  async deactivatePromoCode(@Param('code') code: string) {
    return this.bonusService.deactivatePromoCode(code);
  }
}
