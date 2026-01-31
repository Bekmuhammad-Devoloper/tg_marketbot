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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LotteryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const lottery_service_1 = require("./lottery.service");
let LotteryController = class LotteryController {
    constructor(lotteryService) {
        this.lotteryService = lotteryService;
    }
    async spinWheel(data) {
        return this.lotteryService.spinWheel(BigInt(data.telegramId), data.betAmount);
    }
    async getSpinWheelStats(telegramId) {
        return this.lotteryService.getSpinWheelStats(BigInt(telegramId));
    }
    async playLottery(data) {
        return this.lotteryService.playLottery(BigInt(data.telegramId), data.chosenNumber, data.betAmount);
    }
    async getLotteryStats(telegramId) {
        return this.lotteryService.getLotteryStats(BigInt(telegramId));
    }
    async getLeaderboard(type = 'all', limit = '10') {
        return this.lotteryService.getLeaderboard(type, parseInt(limit));
    }
    async getGameStats() {
        return this.lotteryService.getGameStats();
    }
};
exports.LotteryController = LotteryController;
__decorate([
    (0, common_1.Post)('spin'),
    (0, swagger_1.ApiOperation)({ summary: 'Spin the wheel' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "spinWheel", null);
__decorate([
    (0, common_1.Get)('spin/stats/:telegramId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get spin wheel stats for user' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "getSpinWheelStats", null);
__decorate([
    (0, common_1.Post)('lottery'),
    (0, swagger_1.ApiOperation)({ summary: 'Play lucky number game' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "playLottery", null);
__decorate([
    (0, common_1.Get)('lottery/stats/:telegramId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get lottery stats for user' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "getLotteryStats", null);
__decorate([
    (0, common_1.Get)('leaderboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get leaderboard' }),
    __param(0, (0, common_1.Query)('type')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "getLeaderboard", null);
__decorate([
    (0, common_1.Get)('admin/stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get game statistics (Admin)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "getGameStats", null);
exports.LotteryController = LotteryController = __decorate([
    (0, swagger_1.ApiTags)('Lottery & Games'),
    (0, common_1.Controller)('api/games'),
    __metadata("design:paramtypes", [lottery_service_1.LotteryService])
], LotteryController);
//# sourceMappingURL=lottery.controller.js.map