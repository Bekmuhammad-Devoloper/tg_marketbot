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
exports.PaymentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const payments_service_1 = require("./payments.service");
let PaymentsController = class PaymentsController {
    constructor(paymentsService) {
        this.paymentsService = paymentsService;
    }
    generatePaymeUrl(data) {
        const url = this.paymentsService.generatePaymeUrl(data.orderId, data.amount);
        return { url };
    }
    generateClickUrl(data) {
        const url = this.paymentsService.generateClickUrl(data.orderId, data.amount);
        return { url };
    }
    async handlePaymeCallback(data) {
        return this.paymentsService.handlePaymeCallback(data);
    }
    async handleClickPrepare(data) {
        return this.paymentsService.handleClickPrepare(data);
    }
    async handleClickComplete(data) {
        return this.paymentsService.handleClickComplete(data);
    }
};
exports.PaymentsController = PaymentsController;
__decorate([
    (0, common_1.Post)('payme'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate Payme payment URL' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "generatePaymeUrl", null);
__decorate([
    (0, common_1.Post)('click'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate Click payment URL' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "generateClickUrl", null);
__decorate([
    (0, common_1.Post)('payme/callback'),
    (0, swagger_1.ApiOperation)({ summary: 'Payme callback handler' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "handlePaymeCallback", null);
__decorate([
    (0, common_1.Post)('click/prepare'),
    (0, swagger_1.ApiOperation)({ summary: 'Click prepare handler' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "handleClickPrepare", null);
__decorate([
    (0, common_1.Post)('click/complete'),
    (0, swagger_1.ApiOperation)({ summary: 'Click complete handler' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "handleClickComplete", null);
exports.PaymentsController = PaymentsController = __decorate([
    (0, swagger_1.ApiTags)('Payments'),
    (0, common_1.Controller)('api/payments'),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService])
], PaymentsController);
//# sourceMappingURL=payments.controller.js.map