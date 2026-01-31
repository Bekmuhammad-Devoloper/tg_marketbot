import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
export declare class ContestService {
    private prisma;
    private configService;
    private bot;
    constructor(prisma: PrismaService, configService: ConfigService);
    checkBotIsAdmin(channelId: string): Promise<boolean>;
    getChannelInfo(channelId: string): Promise<{
        id: number;
        title: string;
        username: string | null | undefined;
        membersCount: number;
    } | null>;
    createContest(data: {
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
    }): Promise<{
        success: boolean;
        error: string;
        contest?: undefined;
    } | {
        success: boolean;
        contest: {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            status: string;
            title: string;
            prize: string;
            prizeAmount: number;
            prizeType: string;
            winnersCount: number;
            startDate: Date;
            endDate: Date;
            ticketPrice: number;
            channelId: string | null;
            channelUsername: string | null;
            channelTitle: string | null;
            requireChannels: string | null;
            requireReferral: number;
            imageUrl: string | null;
        };
        error?: undefined;
    }>;
    getActiveContests(): Promise<{
        isBotAdmin: boolean;
        _count: {
            participants: number;
        };
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        status: string;
        title: string;
        prize: string;
        prizeAmount: number;
        prizeType: string;
        winnersCount: number;
        startDate: Date;
        endDate: Date;
        ticketPrice: number;
        channelId: string | null;
        channelUsername: string | null;
        channelTitle: string | null;
        requireChannels: string | null;
        requireReferral: number;
        imageUrl: string | null;
    }[]>;
    getContest(contestId: number): Promise<({
        _count: {
            participants: number;
        };
        participants: {
            id: number;
            telegramId: bigint;
            username: string | null;
            firstName: string | null;
            contestId: number;
            joinedAt: Date;
        }[];
        winners: {
            id: number;
            telegramId: bigint;
            username: string | null;
            firstName: string | null;
            contestId: number;
            position: number;
            prizeGiven: boolean;
            wonAt: Date;
        }[];
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        status: string;
        title: string;
        prize: string;
        prizeAmount: number;
        prizeType: string;
        winnersCount: number;
        startDate: Date;
        endDate: Date;
        ticketPrice: number;
        channelId: string | null;
        channelUsername: string | null;
        channelTitle: string | null;
        requireChannels: string | null;
        requireReferral: number;
        imageUrl: string | null;
    }) | {
        isBotAdmin: boolean;
        _count: {
            participants: number;
        };
        participants: {
            id: number;
            telegramId: bigint;
            username: string | null;
            firstName: string | null;
            contestId: number;
            joinedAt: Date;
        }[];
        winners: {
            id: number;
            telegramId: bigint;
            username: string | null;
            firstName: string | null;
            contestId: number;
            position: number;
            prizeGiven: boolean;
            wonAt: Date;
        }[];
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        status: string;
        title: string;
        prize: string;
        prizeAmount: number;
        prizeType: string;
        winnersCount: number;
        startDate: Date;
        endDate: Date;
        ticketPrice: number;
        channelId: string | null;
        channelUsername: string | null;
        channelTitle: string | null;
        requireChannels: string | null;
        requireReferral: number;
        imageUrl: string | null;
    } | null>;
    buyTicket(contestId: number, telegramId: bigint, userData: {
        username?: string;
        firstName?: string;
        ticketCount?: number;
    }): Promise<{
        success: boolean;
        error: string;
        required?: undefined;
        current?: undefined;
        ticketCount?: undefined;
        totalCost?: undefined;
        newBalance?: undefined;
    } | {
        success: boolean;
        error: string;
        required: number;
        current: number;
        ticketCount?: undefined;
        totalCost?: undefined;
        newBalance?: undefined;
    } | {
        success: boolean;
        ticketCount: number;
        totalCost: number;
        newBalance: number;
        error?: undefined;
        required?: undefined;
        current?: undefined;
    }>;
    joinContest(contestId: number, telegramId: bigint, userData: {
        username?: string;
        firstName?: string;
    }): Promise<{
        success: boolean;
        error: string;
        channel?: undefined;
        required?: undefined;
        current?: undefined;
    } | {
        success: boolean;
        error: string;
        channel: string;
        required?: undefined;
        current?: undefined;
    } | {
        success: boolean;
        error: string;
        required: number;
        current: number;
        channel?: undefined;
    } | {
        success: boolean;
        error?: undefined;
        channel?: undefined;
        required?: undefined;
        current?: undefined;
    }>;
    pickWinnersFromChannel(contestId: number): Promise<{
        id: number;
        telegramId: bigint;
        username: string | null;
        firstName: string | null;
        contestId: number;
        joinedAt: Date;
    }[]>;
    pickWinners(contestId: number): Promise<{
        id: number;
        telegramId: bigint;
        username: string | null;
        firstName: string | null;
        contestId: number;
        joinedAt: Date;
    }[]>;
    private awardPrize;
    announceResults(contestId: number, channelId?: string): Promise<string | undefined>;
    checkChannelMembership(telegramId: bigint, channelUsername: string): Promise<boolean>;
    getAllContests(page?: number, limit?: number): Promise<{
        contests: ({
            _count: {
                participants: number;
                winners: number;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            status: string;
            title: string;
            prize: string;
            prizeAmount: number;
            prizeType: string;
            winnersCount: number;
            startDate: Date;
            endDate: Date;
            ticketPrice: number;
            channelId: string | null;
            channelUsername: string | null;
            channelTitle: string | null;
            requireChannels: string | null;
            requireReferral: number;
            imageUrl: string | null;
        })[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    cancelContest(contestId: number): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        status: string;
        title: string;
        prize: string;
        prizeAmount: number;
        prizeType: string;
        winnersCount: number;
        startDate: Date;
        endDate: Date;
        ticketPrice: number;
        channelId: string | null;
        channelUsername: string | null;
        channelTitle: string | null;
        requireChannels: string | null;
        requireReferral: number;
        imageUrl: string | null;
    }>;
    autoEndExpiredContests(): Promise<number>;
}
