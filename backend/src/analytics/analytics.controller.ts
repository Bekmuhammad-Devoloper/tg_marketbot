import { Controller, Get, Post, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller('api/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  // ============== DASHBOARD ==============

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  async getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }

  // ============== KUNLIK STATISTIKA ==============

  @Post('daily/update')
  @ApiOperation({ summary: 'Update daily statistics' })
  async updateDailyStats() {
    return this.analyticsService.updateDailyStats();
  }

  @Get('daily')
  @ApiOperation({ summary: 'Get daily statistics' })
  async getDailyStats(@Query('date') date?: string) {
    return this.analyticsService.getDailyStats(date ? new Date(date) : undefined);
  }

  @Get('weekly')
  @ApiOperation({ summary: 'Get weekly statistics' })
  async getWeeklyStats() {
    return this.analyticsService.getWeeklyStats();
  }

  @Get('monthly')
  @ApiOperation({ summary: 'Get monthly statistics' })
  async getMonthlyStats() {
    return this.analyticsService.getMonthlyStats();
  }

  // ============== FOYDALANUVCHI ==============

  @Get('user/:telegramId')
  @ApiOperation({ summary: 'Get user statistics' })
  async getUserStats(@Param('telegramId') telegramId: string) {
    return this.analyticsService.getUserStats(BigInt(telegramId));
  }

  @Post('user/:telegramId/activity')
  @ApiOperation({ summary: 'Update user activity' })
  async updateUserActivity(
    @Param('telegramId') telegramId: string,
    @Query('action') action: string = 'page_view',
  ) {
    return this.analyticsService.updateUserActivity(BigInt(telegramId), action);
  }

  // ============== TOP / RECENT ==============

  @Get('top-users')
  @ApiOperation({ summary: 'Get top users' })
  async getTopUsers(@Query('limit') limit: string = '10') {
    return this.analyticsService.getTopUsers(parseInt(limit));
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent activities' })
  async getRecentActivities(@Query('limit') limit: string = '20') {
    return this.analyticsService.getRecentActivities(parseInt(limit));
  }
}
