import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ChannelService } from './channel.service';

@ApiTags('Channel')
@Controller('api/channel')
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  @Get()
  @ApiOperation({ summary: 'Get all channels' })
  async getAllChannels() {
    return this.channelService.getAllChannels();
  }

  @Get('required')
  @ApiOperation({ summary: 'Get required subscription channels' })
  async getRequiredChannels() {
    return this.channelService.getRequiredChannels();
  }

  @Post('check-subscription')
  @ApiOperation({ summary: 'Check user subscription to all required channels' })
  async checkSubscription(@Body() data: { telegramId: string }) {
    return this.channelService.checkAllSubscriptions(BigInt(data.telegramId));
  }

  @Post('check-membership')
  @ApiOperation({ summary: 'Check membership in a specific channel' })
  async checkMembership(@Body() data: { telegramId: string; channelId: string }) {
    return this.channelService.checkMembership(
      BigInt(data.telegramId),
      BigInt(data.channelId),
    );
  }

  @Post()
  @ApiOperation({ summary: 'Add a channel (Admin)' })
  async addChannel(@Body() data: {
    channelId: string;
    username?: string;
    title?: string;
    isRequired?: boolean;
  }) {
    return this.channelService.addChannel(BigInt(data.channelId), {
      username: data.username,
      title: data.title,
      isRequired: data.isRequired,
    });
  }

  @Get('info/:channelId')
  @ApiOperation({ summary: 'Get channel info from Telegram' })
  async getChannelInfo(@Param('channelId') channelId: string) {
    return this.channelService.getChannelInfo(channelId);
  }

  @Post('send-message')
  @ApiOperation({ summary: 'Send message to channel (Admin)' })
  async sendMessage(@Body() data: {
    channelId: string;
    message: string;
    parseMode?: 'Markdown' | 'HTML';
  }) {
    return this.channelService.sendMessageToChannel(
      data.channelId,
      data.message,
      { parseMode: data.parseMode },
    );
  }

  @Put(':channelId')
  @ApiOperation({ summary: 'Update channel settings (Admin)' })
  async updateChannel(
    @Param('channelId') channelId: string,
    @Body() data: { isRequired?: boolean; isActive?: boolean },
  ) {
    return this.channelService.updateChannel(BigInt(channelId), data);
  }

  @Delete(':channelId')
  @ApiOperation({ summary: 'Remove channel (Admin)' })
  async removeChannel(@Param('channelId') channelId: string) {
    return this.channelService.removeChannel(BigInt(channelId));
  }

  @Get('is-admin/:channelId')
  @ApiOperation({ summary: 'Check if bot is admin in channel' })
  async isBotAdmin(@Param('channelId') channelId: string) {
    const isAdmin = await this.channelService.isBotAdmin(channelId);
    return { isAdmin };
  }
}
