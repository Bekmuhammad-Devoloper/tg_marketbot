import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
export declare class ChannelService {
    private prisma;
    private configService;
    private bot;
    constructor(prisma: PrismaService, configService: ConfigService);
    addChannel(channelId: bigint, data: {
        username?: string;
        title?: string;
        isRequired?: boolean;
    }): Promise<{
        id: number;
        username: string | null;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        channelId: bigint;
        isRequired: boolean;
        isActive: boolean;
        memberCount: number;
        lastChecked: Date;
    }>;
    getAllChannels(): Promise<{
        id: number;
        username: string | null;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        channelId: bigint;
        isRequired: boolean;
        isActive: boolean;
        memberCount: number;
        lastChecked: Date;
    }[]>;
    getRequiredChannels(): Promise<{
        id: number;
        username: string | null;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        channelId: bigint;
        isRequired: boolean;
        isActive: boolean;
        memberCount: number;
        lastChecked: Date;
    }[]>;
    checkAllSubscriptions(telegramId: bigint): Promise<{
        allSubscribed: boolean;
        missingChannels: {
            channelId: bigint;
            username?: string;
            title?: string;
        }[];
    }>;
    checkMembership(telegramId: bigint, channelId: bigint): Promise<boolean>;
    checkMembershipByUsername(telegramId: bigint, username: string): Promise<boolean>;
    getChannelInfo(channelId: string): Promise<{
        id: number;
        title: string | undefined;
        username: string | undefined;
        memberCount: number;
        type: "channel" | "group" | "supergroup" | "private";
    } | null>;
    updateChannelMemberCount(channelId: bigint): Promise<void>;
    sendMessageToChannel(channelId: bigint | string, message: string, options?: {
        parseMode?: 'Markdown' | 'HTML';
        disableNotification?: boolean;
    }): Promise<import("@telegraf/types").Message.TextMessage | null>;
    sendPhotoToChannel(channelId: bigint | string, photoUrl: string, caption?: string): Promise<import("@telegraf/types").Message.PhotoMessage | null>;
    removeChannel(channelId: bigint): Promise<{
        id: number;
        username: string | null;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        channelId: bigint;
        isRequired: boolean;
        isActive: boolean;
        memberCount: number;
        lastChecked: Date;
    }>;
    updateChannel(channelId: bigint, data: {
        isRequired?: boolean;
        isActive?: boolean;
    }): Promise<{
        id: number;
        username: string | null;
        createdAt: Date;
        updatedAt: Date;
        title: string | null;
        channelId: bigint;
        isRequired: boolean;
        isActive: boolean;
        memberCount: number;
        lastChecked: Date;
    }>;
    isBotAdmin(channelId: bigint | string): Promise<boolean>;
}
