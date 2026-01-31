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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const users_service_1 = require("./users.service");
let UsersController = class UsersController {
    constructor(usersService) {
        this.usersService = usersService;
    }
    async getUser(telegramId) {
        return this.usersService.findByTelegramId(BigInt(telegramId));
    }
    async updateLanguage(telegramId, languageCode) {
        return this.usersService.updateLanguage(BigInt(telegramId), languageCode);
    }
    async updatePaymentMethod(telegramId, paymentMethod) {
        return this.usersService.updatePaymentMethod(BigInt(telegramId), paymentMethod);
    }
    async getReferralStats(telegramId) {
        const user = await this.usersService.findByTelegramId(BigInt(telegramId));
        if (!user)
            return null;
        return this.usersService.getReferralStats(user.id);
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)(':telegramId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user by Telegram ID' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getUser", null);
__decorate([
    (0, common_1.Put)(':telegramId/language'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user language' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __param(1, (0, common_1.Body)('languageCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateLanguage", null);
__decorate([
    (0, common_1.Put)(':telegramId/payment-method'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user payment method' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __param(1, (0, common_1.Body)('paymentMethod')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updatePaymentMethod", null);
__decorate([
    (0, common_1.Get)(':telegramId/referral-stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user referral statistics' }),
    __param(0, (0, common_1.Param)('telegramId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getReferralStats", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('Users'),
    (0, common_1.Controller)('api/users'),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
//# sourceMappingURL=users.controller.js.map