import { ChannelService } from './channel.service';
export declare class ChannelController {
    private readonly channelService;
    constructor(channelService: ChannelService);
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
    checkSubscription(data: {
        telegramId: string;
    }): Promise<{
        allSubscribed: boolean;
        missingChannels: {
            channelId: bigint;
            username?: string;
            title?: string;
        }[];
    }>;
    checkMembership(data: {
        telegramId: string;
        channelId: string;
    }): Promise<boolean>;
    addChannel(data: {
        channelId: string;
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
    getChannelInfo(channelId: string): Promise<{
        id: number;
        title: string | undefined;
        username: string | undefined;
        memberCount: number;
        type: "channel" | "group" | "supergroup" | "private";
    } | null>;
    sendMessage(data: {
        channelId: string;
        message: string;
        parseMode?: 'Markdown' | 'HTML';
    }): Promise<import("@telegraf/types").Message.TextMessage | null>;
    updateChannel(channelId: string, data: {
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
    removeChannel(channelId: string): Promise<{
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
    isBotAdmin(channelId: string): Promise<{
        isAdmin: boolean;
    }>;
}
