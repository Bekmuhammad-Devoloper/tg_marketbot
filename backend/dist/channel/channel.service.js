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
exports.ChannelService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const telegraf_1 = require("telegraf");
const config_1 = require("@nestjs/config");
let ChannelService = class ChannelService {
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
        const token = this.configService.get('BOT_TOKEN');
        if (token && !token.startsWith('placeholder')) {
            this.bot = new telegraf_1.Telegraf(token);
        }
    }
    async addChannel(channelId, data) {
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
    async getAllChannels() {
        return this.prisma.channel.findMany({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getRequiredChannels() {
        return this.prisma.channel.findMany({
            where: { isRequired: true, isActive: true },
        });
    }
    async checkAllSubscriptions(telegramId) {
        const requiredChannels = await this.getRequiredChannels();
        const missingChannels = [];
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
    async checkMembership(telegramId, channelId) {
        if (!this.bot)
            return true;
        try {
            const member = await this.bot.telegram.getChatMember(channelId.toString(), Number(telegramId));
            return ['member', 'administrator', 'creator'].includes(member.status);
        }
        catch {
            return false;
        }
    }
    async checkMembershipByUsername(telegramId, username) {
        if (!this.bot)
            return true;
        try {
            const member = await this.bot.telegram.getChatMember(`@${username}`, Number(telegramId));
            return ['member', 'administrator', 'creator'].includes(member.status);
        }
        catch {
            return false;
        }
    }
    async getChannelInfo(channelId) {
        if (!this.bot)
            return null;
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
        }
        catch {
            return null;
        }
    }
    async updateChannelMemberCount(channelId) {
        if (!this.bot)
            return;
        try {
            const count = await this.bot.telegram.getChatMembersCount(channelId.toString());
            await this.prisma.channel.update({
                where: { channelId },
                data: { memberCount: count, lastChecked: new Date() },
            });
        }
        catch (error) {
            console.error('Failed to update member count:', error);
        }
    }
    async sendMessageToChannel(channelId, message, options) {
        if (!this.bot)
            return null;
        try {
            return await this.bot.telegram.sendMessage(channelId.toString(), message, {
                parse_mode: options?.parseMode || 'Markdown',
                disable_notification: options?.disableNotification,
            });
        }
        catch (error) {
            console.error('Failed to send message to channel:', error);
            return null;
        }
    }
    async sendPhotoToChannel(channelId, photoUrl, caption) {
        if (!this.bot)
            return null;
        try {
            return await this.bot.telegram.sendPhoto(channelId.toString(), photoUrl, { caption, parse_mode: 'Markdown' });
        }
        catch (error) {
            console.error('Failed to send photo to channel:', error);
            return null;
        }
    }
    async removeChannel(channelId) {
        return this.prisma.channel.update({
            where: { channelId },
            data: { isActive: false },
        });
    }
    async updateChannel(channelId, data) {
        return this.prisma.channel.update({
            where: { channelId },
            data,
        });
    }
    async isBotAdmin(channelId) {
        if (!this.bot)
            return false;
        try {
            const botInfo = await this.bot.telegram.getMe();
            const member = await this.bot.telegram.getChatMember(channelId.toString(), botInfo.id);
            return ['administrator', 'creator'].includes(member.status);
        }
        catch {
            return false;
        }
    }
};
exports.ChannelService = ChannelService;
exports.ChannelService = ChannelService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], ChannelService);
//# sourceMappingURL=channel.service.js.map