import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Telegraf } from 'telegraf';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ContestService {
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

  // Bot kanal admini yoki yo'qligini tekshirish
  async checkBotIsAdmin(channelId: string): Promise<boolean> {
    if (!this.bot) return false;

    try {
      const botInfo = await this.bot.telegram.getMe();
      const member = await this.bot.telegram.getChatMember(channelId, botInfo.id);
      return ['administrator', 'creator'].includes(member.status);
    } catch (error) {
      console.error('Failed to check bot admin status:', error);
      return false;
    }
  }

  // Kanal ma'lumotlarini olish
  async getChannelInfo(channelId: string) {
    if (!this.bot) return null;

    try {
      const chat = await this.bot.telegram.getChat(channelId);
      const membersCount = await this.bot.telegram.getChatMembersCount(channelId);
      
      return {
        id: chat.id,
        title: 'title' in chat ? chat.title : 'Unknown',
        username: 'username' in chat ? chat.username : null,
        membersCount,
      };
    } catch (error) {
      console.error('Failed to get channel info:', error);
      return null;
    }
  }

  // Konkurs yaratish (kanal bilan)
  async createContest(data: {
    title: string;
    description: string;
    prize: string;
    prizeAmount: number;
    prizeType: 'stars' | 'premium';
    winnersCount: number;
    endDate: Date;
    channelId?: string;
    channelUsername?: string;
    ticketPrice?: number;
    requireChannels?: string[];
    requireReferral?: number;
    imageUrl?: string;
  }) {
    // Kanal berilgan bo'lsa, bot admin ekanligini tekshirish
    if (data.channelId) {
      const isBotAdmin = await this.checkBotIsAdmin(data.channelId);
      if (!isBotAdmin) {
        return { success: false, error: 'bot_not_admin' };
      }
    }

    const contest = await this.prisma.contest.create({
      data: {
        title: data.title,
        description: data.description,
        prize: data.prize,
        prizeAmount: data.prizeAmount,
        prizeType: data.prizeType,
        winnersCount: data.winnersCount,
        endDate: data.endDate,
        channelId: data.channelId,
        channelUsername: data.channelUsername,
        ticketPrice: data.ticketPrice || 10,
        requireChannels: data.requireChannels ? JSON.stringify(data.requireChannels) : null,
        requireReferral: data.requireReferral || 0,
        imageUrl: data.imageUrl,
      },
    });

    return { success: true, contest };
  }

  // Faol konkurslarni olish
  async getActiveContests() {
    const contests = await this.prisma.contest.findMany({
      where: {
        status: 'active',
        endDate: { gt: new Date() },
      },
      include: {
        _count: { select: { participants: true } },
      },
      orderBy: { endDate: 'asc' },
    });

    // Bot admin statusini tekshirish
    const contestsWithAdminStatus = await Promise.all(
      contests.map(async (contest) => {
        let isBotAdmin = true;
        if (contest.channelId) {
          isBotAdmin = await this.checkBotIsAdmin(contest.channelId);
        }
        return { ...contest, isBotAdmin };
      })
    );

    return contestsWithAdminStatus;
  }

  // Konkurs ma'lumotlarini olish
  async getContest(contestId: number) {
    const contest = await this.prisma.contest.findUnique({
      where: { id: contestId },
      include: {
        participants: true,
        winners: true,
        _count: { select: { participants: true } },
      },
    });

    if (contest?.channelId) {
      const isBotAdmin = await this.checkBotIsAdmin(contest.channelId);
      return { ...contest, isBotAdmin };
    }

    return contest;
  }

  // Chipta sotib olish
  async buyTicket(contestId: number, telegramId: bigint, userData: {
    username?: string;
    firstName?: string;
    ticketCount?: number;
  }) {
    const ticketCount = userData.ticketCount || 1;

    const contest = await this.prisma.contest.findUnique({
      where: { id: contestId },
    });

    if (!contest) {
      return { success: false, error: 'contest_not_found' };
    }

    if (contest.status !== 'active') {
      return { success: false, error: 'contest_ended' };
    }

    if (new Date() > contest.endDate) {
      return { success: false, error: 'contest_expired' };
    }

    // Bot admin tekshirish (kanal orqali konkurs bo'lsa)
    if (contest.channelId) {
      const isBotAdmin = await this.checkBotIsAdmin(contest.channelId);
      if (!isBotAdmin) {
        return { success: false, error: 'bot_not_admin' };
      }

      // User kanalga a'zo ekanligini tekshirish
      const isMember = await this.checkChannelMembership(telegramId, contest.channelId);
      if (!isMember) {
        return { success: false, error: 'not_channel_member' };
      }
    }

    // Foydalanuvchi balansini tekshirish
    const user = await this.prisma.user.findUnique({
      where: { telegramId },
    });

    const totalCost = contest.ticketPrice * ticketCount;

    if (!user || user.bonusStars < totalCost) {
      return { 
        success: false, 
        error: 'insufficient_balance',
        required: totalCost,
        current: user?.bonusStars || 0,
      };
    }

    // Balansdan yechish va chiptalarni qo'shish
    await this.prisma.$transaction(async (tx) => {
      // Balansdan yechish
      await tx.user.update({
        where: { telegramId },
        data: { bonusStars: { decrement: totalCost } },
      });

      // Har bir chipta uchun participant yaratish
      for (let i = 0; i < ticketCount; i++) {
        await tx.contestParticipant.create({
          data: {
            contestId,
            telegramId,
            username: userData.username,
            firstName: userData.firstName,
          },
        });
      }

      // Tranzaksiya yozish
      await tx.transaction.create({
        data: {
          userId: user.id,
          type: 'contest_ticket',
          amount: -totalCost,
          description: `Konkurs chiptasi - ${ticketCount} dona x ${contest.ticketPrice}⭐`,
        },
      });
    });

    const updatedUser = await this.prisma.user.findUnique({
      where: { telegramId },
    });

    return { 
      success: true, 
      ticketCount,
      totalCost,
      newBalance: updatedUser?.bonusStars || 0,
    };
  }

  // Konkursga qo'shilish (eski bepul versiya)
  async joinContest(contestId: number, telegramId: bigint, userData: {
    username?: string;
    firstName?: string;
  }) {
    const contest = await this.prisma.contest.findUnique({
      where: { id: contestId },
    });

    if (!contest) {
      return { success: false, error: 'contest_not_found' };
    }

    if (contest.status !== 'active') {
      return { success: false, error: 'contest_ended' };
    }

    if (new Date() > contest.endDate) {
      return { success: false, error: 'contest_expired' };
    }

    // Kanal obunasini tekshirish
    if (contest.requireChannels) {
      const channels = JSON.parse(contest.requireChannels) as string[];
      for (const channel of channels) {
        const isMember = await this.checkChannelMembership(telegramId, channel);
        if (!isMember) {
          return { success: false, error: 'not_subscribed', channel };
        }
      }
    }

    // Referral sonini tekshirish
    if (contest.requireReferral > 0) {
      const user = await this.prisma.user.findUnique({
        where: { telegramId },
        include: { referrals: true },
      });
      
      if (!user || user.referrals.length < contest.requireReferral) {
        return { 
          success: false, 
          error: 'not_enough_referrals',
          required: contest.requireReferral,
          current: user?.referrals.length || 0,
        };
      }
    }

    // Avval qo'shilganmi tekshirish
    const existing = await this.prisma.contestParticipant.findFirst({
      where: { contestId, telegramId },
    });

    if (existing) {
      return { success: false, error: 'already_joined' };
    }

    // Qo'shilish
    await this.prisma.contestParticipant.create({
      data: {
        contestId,
        telegramId,
        username: userData.username,
        firstName: userData.firstName,
      },
    });

    return { success: true };
  }

  // Kanal a'zolaridan random g'olib tanlash
  async pickWinnersFromChannel(contestId: number) {
    const contest = await this.prisma.contest.findUnique({
      where: { id: contestId },
      include: { participants: true },
    });

    if (!contest) {
      throw new Error('Contest not found');
    }

    if (!contest.channelId) {
      // Kanal bo'lmasa oddiy tanlash
      return this.pickWinners(contestId);
    }

    // Bot admin ekanligini tekshirish
    const isBotAdmin = await this.checkBotIsAdmin(contest.channelId);
    if (!isBotAdmin) {
      throw new Error('Bot is not admin in channel');
    }

    // Chipta sotib olganlar orasidan tanlash (kanal a'zolari)
    const participants = contest.participants;
    if (participants.length === 0) {
      return [];
    }

    // Unique foydalanuvchilar (har bir chipta - bir shans)
    // Bir foydalanuvchi ko'p chipta olgan bo'lsa, uning shansi ko'p
    const shuffled = [...participants];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Unique g'oliblarni tanlash
    const winnersCount = Math.min(contest.winnersCount, shuffled.length);
    const selectedWinners: typeof participants = [];
    const selectedIds = new Set<string>();

    for (const participant of shuffled) {
      if (selectedWinners.length >= winnersCount) break;
      
      const idKey = participant.telegramId.toString();
      if (!selectedIds.has(idKey)) {
        // Kanal a'zosi ekanligini tekshirish
        const isMember = await this.checkChannelMembership(participant.telegramId, contest.channelId);
        if (isMember) {
          selectedWinners.push(participant);
          selectedIds.add(idKey);
        }
      }
    }

    // G'oliblarni saqlash
    for (let i = 0; i < selectedWinners.length; i++) {
      const winner = selectedWinners[i];
      await this.prisma.contestWinner.create({
        data: {
          contestId,
          telegramId: winner.telegramId,
          username: winner.username,
          firstName: winner.firstName,
          position: i + 1,
        },
      });

      // Sovrinni berish
      await this.awardPrize(winner.telegramId, contest.prizeType, contest.prizeAmount);
    }

    // Konkurs statusini yangilash
    await this.prisma.contest.update({
      where: { id: contestId },
      data: { status: 'ended' },
    });

    return selectedWinners;
  }

  // G'oliblarni tasodifiy tanlash (oddiy)
  async pickWinners(contestId: number) {
    const contest = await this.prisma.contest.findUnique({
      where: { id: contestId },
      include: { participants: true },
    });

    if (!contest) {
      throw new Error('Contest not found');
    }

    const participants = contest.participants;
    if (participants.length === 0) {
      return [];
    }

    // Tasodifiy tanlash (Fisher-Yates shuffle)
    const shuffled = [...participants];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const winnersCount = Math.min(contest.winnersCount, shuffled.length);
    const winners = shuffled.slice(0, winnersCount);

    // G'oliblarni saqlash
    for (let i = 0; i < winners.length; i++) {
      const winner = winners[i];
      await this.prisma.contestWinner.create({
        data: {
          contestId,
          telegramId: winner.telegramId,
          username: winner.username,
          firstName: winner.firstName,
          position: i + 1,
        },
      });

      // Sovrinni berish
      await this.awardPrize(winner.telegramId, contest.prizeType, contest.prizeAmount);
    }

    // Konkurs statusini yangilash
    await this.prisma.contest.update({
      where: { id: contestId },
      data: { status: 'ended' },
    });

    return winners;
  }

  // Sovrin berish
  private async awardPrize(telegramId: bigint, prizeType: string, amount: number) {
    const user = await this.prisma.user.findUnique({
      where: { telegramId },
    });

    if (!user) return;

    if (prizeType === 'stars') {
      await this.prisma.user.update({
        where: { telegramId },
        data: { bonusStars: { increment: amount } },
      });

      await this.prisma.transaction.create({
        data: {
          userId: user.id,
          type: 'contest_prize',
          amount,
          description: `Konkurs g'olibi - ${amount} Stars`,
        },
      });
    }
    // Premium uchun alohida logika kerak bo'ladi
  }

  // Konkurs natijalarini e'lon qilish
  async announceResults(contestId: number, channelId?: string) {
    const contest = await this.prisma.contest.findUnique({
      where: { id: contestId },
      include: { winners: { orderBy: { position: 'asc' } }, participants: true },
    });

    if (!contest || !this.bot) return;

    let message = `🎉 *${contest.title}* natijalari!\n\n`;
    message += `🏆 G'oliblar:\n`;

    contest.winners.forEach((winner, index) => {
      const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
      message += `${medal} ${winner.firstName || winner.username || `ID: ${winner.telegramId}`}\n`;
    });

    message += `\n🎁 Sovrin: ${contest.prize}`;
    message += `\n👥 Jami qatnashchilar: ${contest.participants?.length || 0}`;

    if (channelId) {
      try {
        await this.bot.telegram.sendMessage(channelId, message, { parse_mode: 'Markdown' });
      } catch (error) {
        console.error('Failed to announce results:', error);
      }
    }

    return message;
  }

  // Kanal a'zoligini tekshirish
  async checkChannelMembership(telegramId: bigint, channelUsername: string): Promise<boolean> {
    if (!this.bot) return true;

    try {
      const member = await this.bot.telegram.getChatMember(`@${channelUsername}`, Number(telegramId));
      return ['member', 'administrator', 'creator'].includes(member.status);
    } catch {
      return false;
    }
  }

  // Barcha konkurslar (admin uchun)
  async getAllContests(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [contests, total] = await Promise.all([
      this.prisma.contest.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { participants: true, winners: true } },
        },
      }),
      this.prisma.contest.count(),
    ]);

    return { contests, total, page, totalPages: Math.ceil(total / limit) };
  }

  // Konkursni bekor qilish
  async cancelContest(contestId: number) {
    return this.prisma.contest.update({
      where: { id: contestId },
      data: { status: 'cancelled' },
    });
  }

  // Muddati o'tgan konkurslarni avtomatik yakunlash
  async autoEndExpiredContests() {
    const expiredContests = await this.prisma.contest.findMany({
      where: {
        status: 'active',
        endDate: { lte: new Date() },
      },
    });

    for (const contest of expiredContests) {
      await this.pickWinners(contest.id);
    }

    return expiredContests.length;
  }
}
