import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LotteryService } from './lottery.service';

@ApiTags('Lottery & Games')
@Controller('api/games')
export class LotteryController {
  constructor(private readonly lotteryService: LotteryService) {}

  // ============== SPIN WHEEL ==============

  @Post('spin')
  @ApiOperation({ summary: 'Spin the wheel' })
  async spinWheel(@Body() data: { telegramId: string; betAmount: number }) {
    return this.lotteryService.spinWheel(BigInt(data.telegramId), data.betAmount);
  }

  @Get('spin/stats/:telegramId')
  @ApiOperation({ summary: 'Get spin wheel stats for user' })
  async getSpinWheelStats(@Param('telegramId') telegramId: string) {
    return this.lotteryService.getSpinWheelStats(BigInt(telegramId));
  }

  // ============== LUCKY NUMBER ==============

  @Post('lottery')
  @ApiOperation({ summary: 'Play lucky number game' })
  async playLottery(@Body() data: { 
    telegramId: string; 
    chosenNumber: number; 
    betAmount: number;
  }) {
    return this.lotteryService.playLottery(
      BigInt(data.telegramId),
      data.chosenNumber,
      data.betAmount,
    );
  }

  @Get('lottery/stats/:telegramId')
  @ApiOperation({ summary: 'Get lottery stats for user' })
  async getLotteryStats(@Param('telegramId') telegramId: string) {
    return this.lotteryService.getLotteryStats(BigInt(telegramId));
  }

  // ============== LEADERBOARD ==============

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get leaderboard' })
  async getLeaderboard(
    @Query('type') type: 'spin' | 'lottery' | 'all' = 'all',
    @Query('limit') limit: string = '10',
  ) {
    return this.lotteryService.getLeaderboard(type, parseInt(limit));
  }

  // ============== ADMIN ==============

  @Get('admin/stats')
  @ApiOperation({ summary: 'Get game statistics (Admin)' })
  async getGameStats() {
    return this.lotteryService.getGameStats();
  }
}
