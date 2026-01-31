import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ContestService } from './contest.service';

@ApiTags('Contest')
@Controller('api/contest')
export class ContestController {
  constructor(private readonly contestService: ContestService) {}

  @Get('active')
  @ApiOperation({ summary: 'Get active contests' })
  async getActiveContests() {
    return this.contestService.getActiveContests();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contest by ID' })
  async getContest(@Param('id') id: string) {
    return this.contestService.getContest(parseInt(id));
  }

  @Post('join/:id')
  @ApiOperation({ summary: 'Join a contest (free)' })
  async joinContest(
    @Param('id') id: string,
    @Body() data: { telegramId: string; username?: string; firstName?: string },
  ) {
    return this.contestService.joinContest(
      parseInt(id),
      BigInt(data.telegramId),
      { username: data.username, firstName: data.firstName },
    );
  }

  @Post('buy-ticket/:id')
  @ApiOperation({ summary: 'Buy ticket for a contest' })
  async buyTicket(
    @Param('id') id: string,
    @Body() data: { 
      telegramId: string; 
      username?: string; 
      firstName?: string;
      ticketCount?: number;
    },
  ) {
    return this.contestService.buyTicket(
      parseInt(id),
      BigInt(data.telegramId),
      { 
        username: data.username, 
        firstName: data.firstName,
        ticketCount: data.ticketCount || 1,
      },
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create new contest (Admin)' })
  async createContest(@Body() data: {
    title: string;
    description: string;
    prize: string;
    prizeAmount: number;
    prizeType: 'stars' | 'premium';
    winnersCount: number;
    endDate: string;
    ticketPrice?: number;
    channelId?: string;
    channelUsername?: string;
    requireChannels?: string[];
    requireReferral?: number;
    imageUrl?: string;
  }) {
    return this.contestService.createContest({
      ...data,
      endDate: new Date(data.endDate),
    });
  }

  @Get('check-bot-admin/:channelId')
  @ApiOperation({ summary: 'Check if bot is admin in channel' })
  async checkBotAdmin(@Param('channelId') channelId: string) {
    const isAdmin = await this.contestService.checkBotIsAdmin(channelId);
    const channelInfo = await this.contestService.getChannelInfo(channelId);
    return { isAdmin, channelInfo };
  }

  @Post(':id/pick-winners')
  @ApiOperation({ summary: 'Pick winners for a contest (Admin)' })
  async pickWinners(@Param('id') id: string) {
    return this.contestService.pickWinnersFromChannel(parseInt(id));
  }

  @Post(':id/announce')
  @ApiOperation({ summary: 'Announce contest results (Admin)' })
  async announceResults(
    @Param('id') id: string,
    @Body() data: { channelId?: string },
  ) {
    return this.contestService.announceResults(parseInt(id), data.channelId);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel a contest (Admin)' })
  async cancelContest(@Param('id') id: string) {
    return this.contestService.cancelContest(parseInt(id));
  }

  @Get('admin/all')
  @ApiOperation({ summary: 'Get all contests (Admin)' })
  async getAllContests(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.contestService.getAllContests(parseInt(page), parseInt(limit));
  }
}
