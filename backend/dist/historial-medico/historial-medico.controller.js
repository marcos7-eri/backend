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
exports.HistorialMedicoController = void 0;
const common_1 = require("@nestjs/common");
const historial_medico_service_1 = require("./historial-medico.service");
let HistorialMedicoController = class HistorialMedicoController {
    historialMedicoService;
    constructor(historialMedicoService) {
        this.historialMedicoService = historialMedicoService;
    }
    async findAll(pacienteId, doctorId) {
        return this.historialMedicoService.findAll(pacienteId, doctorId);
    }
    async findOne(id) {
        return this.historialMedicoService.findOne(id);
    }
    async create(body) {
        return this.historialMedicoService.create(body);
    }
    async update(id, body) {
        return this.historialMedicoService.update(id, body);
    }
    async remove(id) {
        return this.historialMedicoService.remove(id);
    }
    async findRecetas(id) {
        return this.historialMedicoService.findRecetas(id);
    }
    async createReceta(body) {
        return this.historialMedicoService.createReceta(body);
    }
    async updateReceta(id, body) {
        return this.historialMedicoService.updateReceta(id, body);
    }
    async removeReceta(id) {
        return this.historialMedicoService.removeReceta(id);
    }
};
exports.HistorialMedicoController = HistorialMedicoController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('paciente_id')),
    __param(1, (0, common_1.Query)('doctor_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/recetas'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "findRecetas", null);
__decorate([
    (0, common_1.Post)('recetas'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "createReceta", null);
__decorate([
    (0, common_1.Put)('recetas/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "updateReceta", null);
__decorate([
    (0, common_1.Delete)('recetas/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HistorialMedicoController.prototype, "removeReceta", null);
exports.HistorialMedicoController = HistorialMedicoController = __decorate([
    (0, common_1.Controller)('historial-medico'),
    __metadata("design:paramtypes", [historial_medico_service_1.HistorialMedicoService])
], HistorialMedicoController);
//# sourceMappingURL=historial-medico.controller.js.map