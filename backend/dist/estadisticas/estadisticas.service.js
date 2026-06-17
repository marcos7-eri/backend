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
exports.EstadisticasService = void 0;
const common_1 = require("@nestjs/common");
const supabase_service_1 = require("../supabase/supabase.service");
let EstadisticasService = class EstadisticasService {
    supabaseService;
    constructor(supabaseService) {
        this.supabaseService = supabaseService;
    }
    async getResumen() {
        const hoy = new Date().toISOString().split('T')[0];
        const inicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            .toISOString().split('T')[0];
        const hace14 = new Date();
        hace14.setDate(hace14.getDate() - 13);
        const desde14 = hace14.toISOString().split('T')[0];
        const [{ data: todasCitas }, { data: pacientes }, { data: doctores }, { data: citasUltimas14 },] = await Promise.all([
            this.supabaseService.client
                .from('citas')
                .select('id, fecha, estado, doctor_id, doctores(perfiles(nombre_completo))'),
            this.supabaseService.client.from('pacientes').select('id, creado_en'),
            this.supabaseService.client.from('doctores').select('id, especialidades(nombre)'),
            this.supabaseService.client
                .from('citas')
                .select('id, fecha, estado')
                .gte('fecha', desde14)
                .order('fecha'),
        ]);
        const citas = todasCitas ?? [];
        const totalCitas = citas.length;
        const citasHoy = citas.filter((c) => c.fecha === hoy).length;
        const citasMes = citas.filter((c) => c.fecha >= inicioMes).length;
        const canceladas = citas.filter((c) => c.estado === 'cancelada').length;
        const tasaCancelacion = totalCitas > 0 ? Math.round((canceladas / totalCitas) * 100) : 0;
        const totalPacientes = (pacientes ?? []).length;
        const totalDoctores = (doctores ?? []).length;
        const estadoMap = {};
        for (const c of citas) {
            estadoMap[c.estado] = (estadoMap[c.estado] ?? 0) + 1;
        }
        const porEstado = Object.entries(estadoMap).map(([estado, count]) => ({ estado, count }));
        const diaMap = {};
        for (const c of (citasUltimas14 ?? [])) {
            diaMap[c.fecha] = (diaMap[c.fecha] ?? 0) + 1;
        }
        const porDia = [];
        for (let i = 13; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const fechaStr = d.toISOString().split('T')[0];
            const dia = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
            porDia.push({ fecha: fechaStr, dia, citas: diaMap[fechaStr] ?? 0 });
        }
        const doctorMap = {};
        for (const c of citas) {
            const id = c.doctor_id;
            const nombre = c.doctores?.perfiles?.nombre_completo ?? 'Doctor';
            if (!doctorMap[id])
                doctorMap[id] = { nombre, count: 0 };
            doctorMap[id].count++;
        }
        const doctoresActivos = Object.values(doctorMap)
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);
        const pacientesPorMes = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const mes = d.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' });
            const inicio = new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
            const fin = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString();
            const count = (pacientes ?? []).filter((p) => p.creado_en >= inicio && p.creado_en <= fin).length;
            pacientesPorMes.push({ mes, pacientes: count });
        }
        return {
            kpis: { totalCitas, citasHoy, citasMes, tasaCancelacion, totalPacientes, totalDoctores },
            porEstado,
            porDia,
            doctoresActivos,
            pacientesPorMes,
        };
    }
};
exports.EstadisticasService = EstadisticasService;
exports.EstadisticasService = EstadisticasService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService])
], EstadisticasService);
//# sourceMappingURL=estadisticas.service.js.map