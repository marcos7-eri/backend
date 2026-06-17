"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HistorialMedicoModule = void 0;
const common_1 = require("@nestjs/common");
const historial_medico_controller_1 = require("./historial-medico.controller");
const historial_medico_service_1 = require("./historial-medico.service");
const notificaciones_module_1 = require("../notificaciones/notificaciones.module");
const auditoria_module_1 = require("../auditoria/auditoria.module");
let HistorialMedicoModule = class HistorialMedicoModule {
};
exports.HistorialMedicoModule = HistorialMedicoModule;
exports.HistorialMedicoModule = HistorialMedicoModule = __decorate([
    (0, common_1.Module)({
        imports: [notificaciones_module_1.NotificacionesModule, auditoria_module_1.AuditoriaModule],
        controllers: [historial_medico_controller_1.HistorialMedicoController],
        providers: [historial_medico_service_1.HistorialMedicoService],
        exports: [historial_medico_service_1.HistorialMedicoService],
    })
], HistorialMedicoModule);
//# sourceMappingURL=historial-medico.module.js.map