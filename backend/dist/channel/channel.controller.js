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
exports.ChannelController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const channel_service_1 = require("./channel.service");
let ChannelController = class ChannelController {
    constructor(channelService) {
        this.channelService = channelService;
    }
    async getAllChannels() {
        return this.channelService.getAllChannels();
    }
    async getRequiredChannels() {
        return this.channelService.getRequiredChannels();
    }
    async checkSubscription(data) {
        return this.channelService.checkAllSubscriptions(BigInt(data.telegramId));
    }
    async checkMembership(data) {
        return this.channelService.checkMembership(BigInt(data.telegramId), BigInt(data.channelId));
    }
    async addChannel(data) {
        return this.channelService.addChannel(BigInt(data.channelId), {
            username: data.username,
            title: data.title,
            isRequired: data.isRequired,
        });
    }
    async getChannelInfo(channelId) {
        return this.channelService.getChannelInfo(channelId);
    }
    async sendMessage(data) {
        return this.channelService.sendMessageToChannel(data.channelId, data.message, { parseMode: data.parseMode });
    }
    async updateChannel(channelId, data) {
        return this.channelService.updateChannel(BigInt(channelId), data);
    }
    async removeChannel(channelId) {
        return this.channelService.removeChannel(BigInt(channelId));
    }
    async isBotAdmin(channelId) {
        const isAdmin = await this.channelService.isBotAdmin(channelId);
        return { isAdmin };
    }
};
exports.ChannelController = ChannelController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all channels' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "getAllChannels", null);
__decorate([
    (0, common_1.Get)('required'),
    (0, swagger_1.ApiOperation)({ summary: 'Get required subscription channels' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "getRequiredChannels", null);
__decorate([
    (0, common_1.Post)('check-subscription'),
    (0, swagger_1.ApiOperation)({ summary: 'Check user subscription to all required channels' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "checkSubscription", null);
__decorate([
    (0, common_1.Post)('check-membership'),
    (0, swagger_1.ApiOperation)({ summary: 'Check membership in a specific channel' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "checkMembership", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Add a channel (Admin)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "addChannel", null);
__decorate([
    (0, common_1.Get)('info/:channelId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get channel info from Telegram' }),
    __param(0, (0, common_1.Param)('channelId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "getChannelInfo", null);
__decorate([
    (0, common_1.Post)('send-message'),
    (0, swagger_1.ApiOperation)({ summary: 'Send message to channel (Admin)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Put)(':channelId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update channel settings (Admin)' }),
    __param(0, (0, common_1.Param)('channelId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "updateChannel", null);
__decorate([
    (0, common_1.Delete)(':channelId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove channel (Admin)' }),
    __param(0, (0, common_1.Param)('channelId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "removeChannel", null);
__decorate([
    (0, common_1.Get)('is-admin/:channelId'),
    (0, swagger_1.ApiOperation)({ summary: 'Check if bot is admin in channel' }),
    __param(0, (0, common_1.Param)('channelId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChannelController.prototype, "isBotAdmin", null);
exports.ChannelController = ChannelController = __decorate([
    (0, swagger_1.ApiTags)('Channel'),
    (0, common_1.Controller)('api/channel'),
    __metadata("design:paramtypes", [channel_service_1.ChannelService])
], ChannelController);
//# sourceMappingURL=channel.controller.js.map