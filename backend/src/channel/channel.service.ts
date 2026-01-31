import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Telegraf } from 'telegraf';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ChannelService {
  private bot: Telegraf;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const token = this.configService.get<string>('BOT_TOKEN');
    if (token && !token.startsWith('placeholder')) {
      this.bot = new Telegraf(token);
    }
  }

  // Kanal qo'shish
  async addChannel(channelId: bigint, data: {
    username?: string;
    title?: string;
    isRequired?: boolean;
  }) {
    return this.prisma.channel.upsert({
      where: { channelId },
      update: {
        username: data.username,
        title: data.title,
        isRequired: data.isRequired,
      },
      create: {
        channelId,
        username: data.username,
        title: data.title,
        isRequired: data.isRequired || false,
      },
    });
  }

  // Barcha kanallar
  async getAllChannels() {
    return this.prisma.channel.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Majburiy obuna kanallari
  async getRequiredChannels() {
    return this.prisma.channel.findMany({
      where: { isRequired: true, isActive: true },
    });
  }

  // Foydalanuvchi barcha kanallarga obunami tekshirish
  async checkAllSubscriptions(telegramId: bigint): Promise<{
    allSubscribed: boolean;
    missingChannels: { channelId: bigint; username?: string; title?: string }[];
  }> {
    const requiredChannels = await this.getRequiredChannels();
    const missingChannels: { channelId: bigint; username?: string; title?: string }[] = [];

    for (const channel of requiredChannels) {
      const isMember = await this.checkMembership(telegramId, channel.channelId);
      if (!isMember) {
        missingChannels.push({
          channelId: channel.channelId,
          username: channel.username || undefined,
          title: channel.title || undefined,
        });
      }
    }

    return {
      allSubscribed: missingChannels.length === 0,
      missingChannels,
    };
  }

  // Kanalga a'zolikni tekshirish
  async checkMembership(telegramId: bigint, channelId: bigint): Promise<boolean> {
    if (!this.bot) return true;

    try {
      const member = await this.bot.telegram.getChatMember(
        channelId.toString(),
        Number(telegramId),
      );
      return ['member', 'administrator', 'creator'].includes(member.status);
    } catch {
      return false;
    }
  }

  // Username bilan tekshirish
  async checkMembershipByUsername(telegramId: bigint, username: string): Promise<boolean> {
    if (!this.bot) return true;

    try {
      const member = await this.bot.telegram.getChatMember(
        `@${username}`,
        Number(telegramId),
      );
      return ['member', 'administrator', 'creator'].includes(member.status);
    } catch {
      return false;
    }
  }

  // Kanal ma'lumotlarini Telegram'dan olish
  async getChannelInfo(channelId: string) {
    if (!this.bot) return null;

    try {
      const chat = await this.bot.telegram.getChat(channelId);
      const memberCount = await this.bot.telegram.getChatMembersCount(channelId);

      return {
        id: chat.id,
        title: 'title' in chat ? chat.title : undefined,
        username: 'username' in chat ? chat.username : undefined,
        memberCount,
        type: chat.type,
      };
    } catch {
      return null;
    }
  }

  // Kanal a'zolar sonini yangilash
  async updateChannelMemberCount(channelId: bigint) {
    if (!this.bot) return;

    try {
      const count = await this.bot.telegram.getChatMembersCount(channelId.toString());
      await this.prisma.channel.update({
        where: { channelId },
        data: { memberCount: count, lastChecked: new Date() },
      });
    } catch (error) {
      console.error('Failed to update member count:', error);
    }
  }

  // Kanalga xabar yuborish
  async sendMessageToChannel(channelId: bigint | string, message: string, options?: {
    parseMode?: 'Markdown' | 'HTML';
    disableNotification?: boolean;
  }) {
    if (!this.bot) return null;

    try {
      return await this.bot.telegram.sendMessage(
        channelId.toString(),
        message,
        {
          parse_mode: options?.parseMode || 'Markdown',
          disable_notification: options?.disableNotification,
        },
      );
    } catch (error) {
      console.error('Failed to send message to channel:', error);
      return null;
    }
  }

  // Kanalga rasm bilan xabar
  async sendPhotoToChannel(channelId: bigint | string, photoUrl: string, caption?: string) {
    if (!this.bot) return null;

    try {
      return await this.bot.telegram.sendPhoto(
        channelId.toString(),
        photoUrl,
        { caption, parse_mode: 'Markdown' },
      );
    } catch (error) {
      console.error('Failed to send photo to channel:', error);
      return null;
    }
  }

  // Kanalni o'chirish
  async removeChannel(channelId: bigint) {
    return this.prisma.channel.update({
      where: { channelId },
      data: { isActive: false },
    });
  }

  // Kanal sozlamalarini yangilash
  async updateChannel(channelId: bigint, data: {
    isRequired?: boolean;
    isActive?: boolean;
  }) {
    return this.prisma.channel.update({
      where: { channelId },
      data,
    });
  }

  // Bot admin ekanligini tekshirish
  async isBotAdmin(channelId: bigint | string): Promise<boolean> {
    if (!this.bot) return false;

    try {
      const botInfo = await this.bot.telegram.getMe();
      const member = await this.bot.telegram.getChatMember(
        channelId.toString(),
        botInfo.id,
      );
      return ['administrator', 'creator'].includes(member.status);
    } catch {
      return false;
    }
  }
}
