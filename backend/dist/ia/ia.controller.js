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
exports.IaController = void 0;
const common_1 = require("@nestjs/common");
const ia_service_1 = require("./ia.service");
let IaController = class IaController {
    iaService;
    constructor(iaService) {
        this.iaService = iaService;
    }
    async chat(body) {
        return this.iaService.chat(body.paciente_id, body.sesion_id, body.mensaje);
    }
    async iniciarSesion(body) {
        return this.iaService.iniciarSesion(body.paciente_id);
    }
    async obtenerMensajes(id) {
        return this.iaService.obtenerMensajes(id);
    }
    async cerrarSesion(id) {
        return this.iaService.cerrarSesion(id);
    }
};
exports.IaController = IaController;
__decorate([
    (0, common_1.Post)('chat'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], IaController.prototype, "chat", null);
__decorate([
    (0, common_1.Post)('sesion'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], IaController.prototype, "iniciarSesion", null);
__decorate([
    (0, common_1.Get)('sesion/:id/mensajes'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], IaController.prototype, "obtenerMensajes", null);
__decorate([
    (0, common_1.Post)('sesion/:id/cerrar'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], IaController.prototype, "cerrarSesion", null);
exports.IaController = IaController = __decorate([
    (0, common_1.Controller)('ia'),
    __metadata("design:paramtypes", [ia_service_1.IaService])
], IaController);
//# sourceMappingURL=ia.controller.js.map