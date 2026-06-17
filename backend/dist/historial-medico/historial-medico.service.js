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
Object.defineProperty(exports, "__esModule", { value: true });
exports.HistorialMedicoService = void 0;
const common_1 = require("@nestjs/common");
const supabase_service_1 = require("../supabase/supabase.service");
const notificaciones_service_1 = require("../notificaciones/notificaciones.service");
const auditoria_service_1 = require("../auditoria/auditoria.service");
let HistorialMedicoService = class HistorialMedicoService {
    supabaseService;
    notificacionesService;
    auditoriaService;
    constructor(supabaseService, notificacionesService, auditoriaService) {
        this.supabaseService = supabaseService;
        this.notificacionesService = notificacionesService;
        this.auditoriaService = auditoriaService;
    }
    audit(accion, registro_id, detalles) {
        this.auditoriaService.create({ accion, tabla: 'historial_medico', registro_id, detalles }).catch(() => { });
    }
    async findAll(pacienteId, doctorId) {
        try {
            let query = this.supabaseService.client
                .from('historial_medico')
                .select(`
          *,
          recetas(*),
          doctores(perfiles(nombre_completo), especialidades(nombre))
        `)
                .order('fecha_registro', { ascending: false });
            if (pacienteId)
                query = query.eq('paciente_id', pacienteId);
            if (doctorId)
                query = query.eq('doctor_id', doctorId);
            const { data, error } = await query;
            if (error)
                throw new common_1.BadRequestException(error.message);
            return data;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async findOne(id) {
        try {
            const { data, error } = await this.supabaseService.client
                .from('historial_medico')
                .select('*, recetas(*), doctores(perfiles(nombre_completo), especialidades(nombre))')
                .eq('id', id)
                .single();
            if (error)
                throw new common_1.BadRequestException(error.message);
            return data;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async create(body) {
        try {
            const { paciente_id, doctor_id, cita_id, sintomas, diagnostico, tratamiento, observaciones } = body;
            if (!paciente_id || !doctor_id) {
                throw new common_1.BadRequestException('paciente_id y doctor_id son requeridos');
            }
            const { data, error } = await this.supabaseService.client
                .from('historial_medico')
                .insert({ paciente_id, doctor_id, cita_id: cita_id || null, sintomas, diagnostico, tratamiento, observaciones })
                .select()
                .single();
            if (error)
                throw new common_1.BadRequestException(error.message);
            this.audit('insert', String(data.id), { paciente_id, doctor_id, cita_id, diagnostico });
            this.notificarPaciente(paciente_id, doctor_id, { diagnostico, tratamiento, sintomas })
                .catch(e => console.error('[Historial] notificarPaciente excepción:', e?.message ?? e));
            return data;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async notificarPaciente(pacienteId, doctorId, historial) {
        console.log('[Notif] Iniciando notificación → paciente_id:', pacienteId);
        const { data: pac, error: errPac } = await this.supabaseService.client
            .from('pacientes')
            .select('perfil_id')
            .eq('id', pacienteId)
            .maybeSingle();
        if (errPac) {
            console.error('[Notif] Error buscando paciente:', errPac.message);
            return;
        }
        if (!pac) {
            console.error('[Notif] Paciente no encontrado, id:', pacienteId);
            return;
        }
        const usuarioId = pac.perfil_id;
        if (!usuarioId) {
            console.error('[Notif] perfil_id es NULL para paciente:', pacienteId);
            return;
        }
        const { data: doc } = await this.supabaseService.client
            .from('doctores')
            .select('perfiles(nombre_completo)')
            .eq('id', doctorId)
            .maybeSingle();
        const nombreDoctor = doc?.perfiles?.nombre_completo ?? 'Tu médico';
        const partes = [];
        if (historial.diagnostico)
            partes.push(`Diagnóstico: ${historial.diagnostico}`);
        if (historial.tratamiento)
            partes.push(`Tratamiento: ${historial.tratamiento}`);
        if (historial.sintomas)
            partes.push(`Síntomas: ${historial.sintomas}`);
        const mensaje = partes.length > 0
            ? `${partes.join('\n')}\n\nRevísalo en la pestaña "Historial" de la app.`
            : 'Entra a la pestaña "Historial" de la app para ver los detalles.';
        try {
            await this.notificacionesService.create({
                usuario_id: usuarioId,
                titulo: `${nombreDoctor} registró tu historial clínico`,
                mensaje,
                tipo: 'resultado',
            });
            console.log('[Notif] ✓ Notificación enviada a usuario_id:', usuarioId);
        }
        catch (e) {
            console.error('[Notif] Error al crear notificación:', e?.message ?? e);
        }
    }
    async update(id, body) {
        try {
            const { sintomas, diagnostico, tratamiento, observaciones } = body;
            const updateData = {};
            if (sintomas !== undefined)
                updateData.sintomas = sintomas;
            if (diagnostico !== undefined)
                updateData.diagnostico = diagnostico;
            if (tratamiento !== undefined)
                updateData.tratamiento = tratamiento;
            if (observaciones !== undefined)
                updateData.observaciones = observaciones;
            const { data, error } = await this.supabaseService.client
                .from('historial_medico')
                .update(updateData)
                .eq('id', id)
                .select()
                .single();
            if (error)
                throw new common_1.BadRequestException(error.message);
            this.audit('update', id, updateData);
            return data;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async remove(id) {
        try {
            const { error } = await this.supabaseService.client
                .from('historial_medico')
                .delete()
                .eq('id', id);
            if (error)
                throw new common_1.BadRequestException(error.message);
            return { success: true };
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async findRecetas(historialId) {
        try {
            const { data, error } = await this.supabaseService.client
                .from('recetas')
                .select('*')
                .eq('historial_id', historialId)
                .order('creado_en', { ascending: false });
            if (error)
                throw new common_1.BadRequestException(error.message);
            return data;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async createReceta(body) {
        try {
            const { historial_id, medicamento, dosis, frecuencia, duracion, instrucciones } = body;
            if (!historial_id || !medicamento) {
                throw new common_1.BadRequestException('historial_id y medicamento son requeridos');
            }
            const { data, error } = await this.supabaseService.client
                .from('recetas')
                .insert({ historial_id, medicamento, dosis, frecuencia, duracion, instrucciones })
                .select()
                .single();
            if (error)
                throw new common_1.BadRequestException(error.message);
            return data;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async updateReceta(id, body) {
        try {
            const { medicamento, dosis, frecuencia, duracion, instrucciones } = body;
            const updateData = {};
            if (medicamento !== undefined)
                updateData.medicamento = medicamento;
            if (dosis !== undefined)
                updateData.dosis = dosis;
            if (frecuencia !== undefined)
                updateData.frecuencia = frecuencia;
            if (duracion !== undefined)
                updateData.duracion = duracion;
            if (instrucciones !== undefined)
                updateData.instrucciones = instrucciones;
            const { data, error } = await this.supabaseService.client
                .from('recetas')
                .update(updateData)
                .eq('id', id)
                .select()
                .single();
            if (error)
                throw new common_1.BadRequestException(error.message);
            return data;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
    async removeReceta(id) {
        try {
            const { error } = await this.supabaseService.client
                .from('recetas')
                .delete()
                .eq('id', id);
            if (error)
                throw new common_1.BadRequestException(error.message);
            return { success: true };
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message);
        }
    }
};
exports.HistorialMedicoService = HistorialMedicoService;
exports.HistorialMedicoService = HistorialMedicoService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        notificaciones_service_1.NotificacionesService,
        auditoria_service_1.AuditoriaService])
], HistorialMedicoService);
//# sourceMappingURL=historial-medico.service.js.map