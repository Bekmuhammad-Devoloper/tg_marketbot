import { LotteryService } from './lottery.service';
export declare class LotteryController {
    private readonly lotteryService;
    constructor(lotteryService: LotteryService);
    spinWheel(data: {
        telegramId: string;
        betAmount: number;
    }): Promise<{
        success: boolean;
        error?: string;
        prize?: {
            type: string;
            value: number;
        };
        winAmount?: number;
        newBalance?: number;
    }>;
    getSpinWheelStats(telegramId: string): Promise<{
        totalSpins: number;
        totalBet: number;
        totalWon: number;
        profit: number;
        lastSpins: {
            id: number;
            telegramId: bigint;
            createdAt: Date;
            prizeType: string | null;
            winAmount: number;
            betAmount: number;
            prizeValue: number;
            lastSpinAt: Date | null;
            freeSpinsLeft: number;
            totalWon: number;
        }[];
    }>;
    playLottery(data: {
        telegramId: string;
        chosenNumber: number;
        betAmount: number;
    }): Promise<{
        success: boolean;
        error?: string;
        luckyNumber?: number;
        result?: string;
        winAmount?: number;
        multiplier?: number;
        newBalance?: number;
    }>;
    getLotteryStats(telegramId: string): Promise<{
        totalGames: number;
        wins: number;
        losses: number;
        winRate: string | number;
        totalBet: number;
        totalWon: number;
        profit: number;
        lastGames: {
            id: number;
            telegramId: bigint;
            createdAt: Date;
            result: string | null;
            winAmount: number;
            betAmount: number;
            gameType: string;
            chosenNumber: number | null;
            resultNumber: number | null;
            isWin: boolean;
            playedAt: Date;
        }[];
    }>;
    getLeaderboard(type?: 'spin' | 'lottery' | 'all', limit?: string): Promise<{
        telegramId: string;
        username: string;
        firstName: string;
        totalWon: number;
    }[]>;
    getGameStats(): Promise<{
        spin: {
            totalGames: number;
            todayGames: number;
            totalBet: number;
            totalWon: number;
            houseProfit: number;
        };
        lottery: {
            totalGames: number;
            todayGames: number;
            totalBet: number;
            totalWon: number;
            houseProfit: number;
        };
    }>;
}
