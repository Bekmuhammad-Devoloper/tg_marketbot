"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContestService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const telegraf_1 = require("telegraf");
const config_1 = require("@nestjs/config");
let ContestService = class ContestService {
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
        const token = this.configService.get('BOT_TOKEN');
        if (token && !token.startsWith('placeholder')) {
            this.bot = new telegraf_1.Telegraf(token);
        }
    }
    async checkBotIsAdmin(channelId) {
        if (!this.bot)
            return false;
        try {
            const botInfo = await this.bot.telegram.getMe();
            const member = await this.bot.telegram.getChatMember(channelId, botInfo.id);
            return ['administrator', 'creator'].includes(member.status);
        }
        catch (error) {
            console.error('Failed to check bot admin status:', error);
            return false;
        }
    }
    async getChannelInfo(channelId) {
        if (!this.bot)
            return null;
        try {
            const chat = await this.bot.telegram.getChat(channelId);
            const membersCount = await this.bot.telegram.getChatMembersCount(channelId);
            return {
                id: chat.id,
                title: 'title' in chat ? chat.title : 'Unknown',
                username: 'username' in chat ? chat.username : null,
                membersCount,
            };
        }
        catch (error) {
            console.error('Failed to get channel info:', error);
            return null;
        }
    }
    async createContest(data) {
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
        const contestsWithAdminStatus = await Promise.all(contests.map(async (contest) => {
            let isBotAdmin = true;
            if (contest.channelId) {
                isBotAdmin = await this.checkBotIsAdmin(contest.channelId);
            }
            return { ...contest, isBotAdmin };
        }));
        return contestsWithAdminStatus;
    }
    async getContest(contestId) {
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
    async buyTicket(contestId, telegramId, userData) {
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
        if (contest.channelId) {
            const isBotAdmin = await this.checkBotIsAdmin(contest.channelId);
            if (!isBotAdmin) {
                return { success: false, error: 'bot_not_admin' };
            }
            const isMember = await this.checkChannelMembership(telegramId, contest.channelId);
            if (!isMember) {
                return { success: false, error: 'not_channel_member' };
            }
        }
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
        await this.prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { telegramId },
                data: { bonusStars: { decrement: totalCost } },
            });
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
    async joinContest(contestId, telegramId, userData) {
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
        if (contest.requireChannels) {
            const channels = JSON.parse(contest.requireChannels);
            for (const channel of channels) {
                const isMember = await this.checkChannelMembership(telegramId, channel);
                if (!isMember) {
                    return { success: false, error: 'not_subscribed', channel };
                }
            }
        }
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
        const existing = await this.prisma.contestParticipant.findFirst({
            where: { contestId, telegramId },
        });
        if (existing) {
            return { success: false, error: 'already_joined' };
        }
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
    async pickWinnersFromChannel(contestId) {
        const contest = await this.prisma.contest.findUnique({
            where: { id: contestId },
            include: { participants: true },
        });
        if (!contest) {
            throw new Error('Contest not found');
        }
        if (!contest.channelId) {
            return this.pickWinners(contestId);
        }
        const isBotAdmin = await this.checkBotIsAdmin(contest.channelId);
        if (!isBotAdmin) {
            throw new Error('Bot is not admin in channel');
        }
        const participants = contest.participants;
        if (participants.length === 0) {
            return [];
        }
        const shuffled = [...participants];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        const winnersCount = Math.min(contest.winnersCount, shuffled.length);
        const selectedWinners = [];
        const selectedIds = new Set();
        for (const participant of shuffled) {
            if (selectedWinners.length >= winnersCount)
                break;
            const idKey = participant.telegramId.toString();
            if (!selectedIds.has(idKey)) {
                const isMember = await this.checkChannelMembership(participant.telegramId, contest.channelId);
                if (isMember) {
                    selectedWinners.push(participant);
                    selectedIds.add(idKey);
                }
            }
        }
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
            await this.awardPrize(winner.telegramId, contest.prizeType, contest.prizeAmount);
        }
        await this.prisma.contest.update({
            where: { id: contestId },
            data: { status: 'ended' },
        });
        return selectedWinners;
    }
    async pickWinners(contestId) {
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
        const shuffled = [...participants];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        const winnersCount = Math.min(contest.winnersCount, shuffled.length);
        const winners = shuffled.slice(0, winnersCount);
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
            await this.awardPrize(winner.telegramId, contest.prizeType, contest.prizeAmount);
        }
        await this.prisma.contest.update({
            where: { id: contestId },
            data: { status: 'ended' },
        });
        return winners;
    }
    async awardPrize(telegramId, prizeType, amount) {
        const user = await this.prisma.user.findUnique({
            where: { telegramId },
        });
        if (!user)
            return;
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
    }
    async announceResults(contestId, channelId) {
        const contest = await this.prisma.contest.findUnique({
            where: { id: contestId },
            include: { winners: { orderBy: { position: 'asc' } }, participants: true },
        });
        if (!contest || !this.bot)
            return;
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
            }
            catch (error) {
                console.error('Failed to announce results:', error);
            }
        }
        return message;
    }
    async checkChannelMembership(telegramId, channelUsername) {
        if (!this.bot)
            return true;
        try {
            const member = await this.bot.telegram.getChatMember(`@${channelUsername}`, Number(telegramId));
            return ['member', 'administrator', 'creator'].includes(member.status);
        }
        catch {
            return false;
        }
    }
    async getAllContests(page = 1, limit = 20) {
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
    async cancelContest(contestId) {
        return this.prisma.contest.update({
            where: { id: contestId },
            data: { status: 'cancelled' },
        });
    }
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
};
exports.ContestService = ContestService;
exports.ContestService = ContestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], ContestService);
//# sourceMappingURL=contest.service.js.map