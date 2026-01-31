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
exports.ContestController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contest_service_1 = require("./contest.service");
let ContestController = class ContestController {
    constructor(contestService) {
        this.contestService = contestService;
    }
    async getActiveContests() {
        return this.contestService.getActiveContests();
    }
    async getContest(id) {
        return this.contestService.getContest(parseInt(id));
    }
    async joinContest(id, data) {
        return this.contestService.joinContest(parseInt(id), BigInt(data.telegramId), { username: data.username, firstName: data.firstName });
    }
    async buyTicket(id, data) {
        return this.contestService.buyTicket(parseInt(id), BigInt(data.telegramId), {
            username: data.username,
            firstName: data.firstName,
            ticketCount: data.ticketCount || 1,
        });
    }
    async createContest(data) {
        return this.contestService.createContest({
            ...data,
            endDate: new Date(data.endDate),
        });
    }
    async checkBotAdmin(channelId) {
        const isAdmin = await this.contestService.checkBotIsAdmin(channelId);
        const channelInfo = await this.contestService.getChannelInfo(channelId);
        return { isAdmin, channelInfo };
    }
    async pickWinners(id) {
        return this.contestService.pickWinnersFromChannel(parseInt(id));
    }
    async announceResults(id, data) {
        return this.contestService.announceResults(parseInt(id), data.channelId);
    }
    async cancelContest(id) {
        return this.contestService.cancelContest(parseInt(id));
    }
    async getAllContests(page = '1', limit = '20') {
        return this.contestService.getAllContests(parseInt(page), parseInt(limit));
    }
};
exports.ContestController = ContestController;
__decorate([
    (0, common_1.Get)('active'),
    (0, swagger_1.ApiOperation)({ summary: 'Get active contests' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "getActiveContests", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get contest by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "getContest", null);
__decorate([
    (0, common_1.Post)('join/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Join a contest (free)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "joinContest", null);
__decorate([
    (0, common_1.Post)('buy-ticket/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Buy ticket for a contest' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "buyTicket", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create new contest (Admin)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "createContest", null);
__decorate([
    (0, common_1.Get)('check-bot-admin/:channelId'),
    (0, swagger_1.ApiOperation)({ summary: 'Check if bot is admin in channel' }),
    __param(0, (0, common_1.Param)('channelId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "checkBotAdmin", null);
__decorate([
    (0, common_1.Post)(':id/pick-winners'),
    (0, swagger_1.ApiOperation)({ summary: 'Pick winners for a contest (Admin)' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "pickWinners", null);
__decorate([
    (0, common_1.Post)(':id/announce'),
    (0, swagger_1.ApiOperation)({ summary: 'Announce contest results (Admin)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "announceResults", null);
__decorate([
    (0, common_1.Put)(':id/cancel'),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel a contest (Admin)' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "cancelContest", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all contests (Admin)' }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ContestController.prototype, "getAllContests", null);
exports.ContestController = ContestController = __decorate([
    (0, swagger_1.ApiTags)('Contest'),
    (0, common_1.Controller)('api/contest'),
    __metadata("design:paramtypes", [contest_service_1.ContestService])
], ContestController);
//# sourceMappingURL=contest.controller.js.map