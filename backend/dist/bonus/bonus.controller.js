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
exports.BonusController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const bonus_service_1 = require("./bonus.service");
let BonusController = class BonusController {
    constructor(bonusService) {
        this.bonusService = bonusService;
    }
    async claimDailyBonus(data) {
        return this.bonusService.claimDailyBonus(BigInt(data.telegramId));
    }
    async getStreakInfo(telegramId) {
        return this.bonusService.getStreakInfo(BigInt(telegramId));
    }
    async getVipStatus(telegramId) {
        return this.bonusService.getVipStatus(BigInt(telegramId));
    }
    async usePromoCode(data) {
        return this.bonusService.usePromoCode(BigInt(data.telegramId), data.code);
    }
    async validatePromoCode(data) {
        return this.bonusService.validatePromoCode(data.code, data.telegramId ? BigInt(data.telegramId) : undefined);
    }
    async createPromoCode(data) {
        return this.bonusService.createPromoCode({
            ...data,
            expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
        });
    }
    async getAllPromoCodes() {
        return this.bonusService.getAllPromoCodes();
    }
    async deactivatePromoCode(code) {
        return this.bonusService.deactivatePromoCode(code);
    }
};
exports.BonusController = BonusController;
__decorate([
    (0, common_1.Post)('daily/claim'),
    (0, swagger_1.ApiOperation)({ summary: 'Claim daily bonus' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "claimDailyBonus", null);
__decorate([
    (0, common_1.Get)('daily/streak/:telegramId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get streak info' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "getStreakInfo", null);
__decorate([
    (0, common_1.Get)('vip/:telegramId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get VIP status' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "getVipStatus", null);
__decorate([
    (0, common_1.Post)('promo/use'),
    (0, swagger_1.ApiOperation)({ summary: 'Use promo code' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "usePromoCode", null);
__decorate([
    (0, common_1.Post)('promo/validate'),
    (0, swagger_1.ApiOperation)({ summary: 'Validate promo code' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "validatePromoCode", null);
__decorate([
    (0, common_1.Post)('promo'),
    (0, swagger_1.ApiOperation)({ summary: 'Create promo code (Admin)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "createPromoCode", null);
__decorate([
    (0, common_1.Get)('promo/all'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all promo codes (Admin)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "getAllPromoCodes", null);
__decorate([
    (0, common_1.Put)('promo/:code/deactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate promo code (Admin)' }),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BonusController.prototype, "deactivatePromoCode", null);
exports.BonusController = BonusController = __decorate([
    (0, swagger_1.ApiTags)('Bonus'),
    (0, common_1.Controller)('api/bonus'),
    __metadata("design:paramtypes", [bonus_service_1.BonusService])
], BonusController);
//# sourceMappingURL=bonus.controller.js.map