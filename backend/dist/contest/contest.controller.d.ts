import { ContestService } from './contest.service';
export declare class ContestController {
    private readonly contestService;
    constructor(contestService: ContestService);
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
    getContest(id: string): Promise<({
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
    joinContest(id: string, data: {
        telegramId: string;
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
    buyTicket(id: string, data: {
        telegramId: string;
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
    createContest(data: {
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
    checkBotAdmin(channelId: string): Promise<{
        isAdmin: boolean;
        channelInfo: {
            id: number;
            title: string;
            username: string | null | undefined;
            membersCount: number;
        } | null;
    }>;
    pickWinners(id: string): Promise<{
        id: number;
        telegramId: bigint;
        username: string | null;
        firstName: string | null;
        contestId: number;
        joinedAt: Date;
    }[]>;
    announceResults(id: string, data: {
        channelId?: string;
    }): Promise<string | undefined>;
    cancelContest(id: string): Promise<{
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
    getAllContests(page?: string, limit?: string): Promise<{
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
}
