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
var RecordatoriosService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecordatoriosService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const supabase_service_1 = require("../supabase/supabase.service");
const notificaciones_service_1 = require("../notificaciones/notificaciones.service");
let RecordatoriosService = RecordatoriosService_1 = class RecordatoriosService {
    supabaseService;
    notificacionesService;
    logger = new common_1.Logger(RecordatoriosService_1.name);
    constructor(supabaseService, notificacionesService) {
        this.supabaseService = supabaseService;
        this.notificacionesService = notificacionesService;
    }
    async enviarRecordatorios() {
        this.logger.log('[Recordatorios] Iniciando cron...');
        const manana = new Date();
        manana.setDate(manana.getDate() + 1);
        const fechaManana = manana.toISOString().split('T')[0];
        const { data: citas, error } = await this.supabaseService.client
            .from('citas')
            .select(`
        id, fecha, hora_inicio,
        pacientes(perfil_id),
        doctores(perfiles(nombre_completo), especialidades(nombre))
      `)
            .eq('fecha', fechaManana)
            .in('estado', ['pendiente', 'confirmada']);
        if (error) {
            this.logger.error('[Recordatorios] Error al consultar citas:', error.message);
            return;
        }
        this.logger.log(`[Recordatorios] Citas para mañana (${fechaManana}): ${citas?.length ?? 0}`);
        for (const cita of (citas ?? [])) {
            try {
                const usuarioId = cita.pacientes?.perfil_id;
                if (!usuarioId) {
                    this.logger.warn('[Recordatorios] Sin perfil_id, cita id:', cita.id);
                    continue;
                }
                const drNombre = cita.doctores?.perfiles?.nombre_completo ?? 'tu médico';
                const esp = cita.doctores?.especialidades?.nombre ?? '';
                const hora = String(cita.hora_inicio ?? '').substring(0, 5);
                const fechaFmt = new Date(fechaManana + 'T00:00:00').toLocaleDateString('es-ES', {
                    weekday: 'long', day: 'numeric', month: 'long',
                });
                await this.notificacionesService.create({
                    usuario_id: usuarioId,
                    titulo: 'Recordatorio: cita médica mañana',
                    mensaje: `Tienes cita con ${drNombre}${esp ? ` (${esp})` : ''} mañana ${fechaFmt} a las ${hora}. ¡No olvides asistir!`,
                    tipo: 'recordatorio',
                });
                this.logger.log(`[Recordatorios] ✓ Enviado a usuario ${usuarioId}`);
            }
            catch (e) {
                this.logger.error('[Recordatorios] Error en cita', cita.id, ':', e?.message ?? e);
            }
        }
        this.logger.log('[Recordatorios] Cron completado.');
    }
};
exports.RecordatoriosService = RecordatoriosService;
__decorate([
    (0, schedule_1.Cron)('0 20 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RecordatoriosService.prototype, "enviarRecordatorios", null);
exports.RecordatoriosService = RecordatoriosService = RecordatoriosService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        notificaciones_service_1.NotificacionesService])
], RecordatoriosService);
//# sourceMappingURL=recordatorios.service.js.map