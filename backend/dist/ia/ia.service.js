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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const supabase_service_1 = require("../supabase/supabase.service");
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const MODELO = 'llama-3.3-70b-versatile';
const SISTEMA_PROMPT = `Eres AsistenteMed, un asistente médico virtual en español para una clínica. Tu rol es ayudar a pacientes a entender sus síntomas y orientarlos sobre qué tipo de médico consultar.

REGLAS OBLIGATORIAS:
- Responde SIEMPRE en español con empatía y lenguaje simple (evita tecnicismos)
- NUNCA emitas diagnósticos definitivos — siempre di "podría ser", "es posible que"
- SIEMPRE recomienda consultar a un médico real
- Máximo 130 palabras por respuesta — sé conciso y claro
- Si hay señales de emergencia, ponlo en MAYÚSCULAS al inicio y recomienda llamar al 911

SEÑALES DE EMERGENCIA (urgencia = "emergencia"):
- Dolor de pecho intenso o presión en el pecho
- Dificultad severa para respirar
- Pérdida o alteración repentina de consciencia
- Sangrado severo incontrolable
- Parálisis facial súbita, confusión, dificultad para hablar
- Convulsiones

ESPECIALIDADES DISPONIBLES EN LA CLÍNICA:
Cardiología, Dermatología, Gastroenterología, Ginecología, Medicina General,
Neurología, Oftalmología, Ortopedia, Otorrinolaringología, Pediatría,
Psiquiatría, Urología, Traumatología, Endocrinología

AL FINAL de CADA respuesta, en una línea separada, agrega exactamente:
[META:{"urgencia":"normal","especialidad":"Medicina General","agendar":false}]
Reemplaza los valores: urgencia = "normal" | "urgente" | "emergencia", especialidad = la más apropiada, agendar = true si recomiendas agendar cita.`;
let IaService = class IaService {
    supabaseService;
    configService;
    groq;
    constructor(supabaseService, configService) {
        this.supabaseService = supabaseService;
        this.configService = configService;
        this.groq = new groq_sdk_1.default({
            apiKey: this.configService.get('GROQ_API_KEY') ?? '',
        });
    }
    async iniciarSesion(pacienteId) {
        const { data, error } = await this.supabaseService.client
            .from('chat_sesiones')
            .insert({ paciente_id: pacienteId })
            .select()
            .single();
        if (error)
            throw new common_1.BadRequestException(error.message);
        return data;
    }
    async obtenerSesion(sesionId) {
        const { data, error } = await this.supabaseService.client
            .from('chat_sesiones')
            .select('*')
            .eq('id', sesionId)
            .single();
        if (error)
            throw new common_1.BadRequestException(error.message);
        return data;
    }
    async obtenerMensajes(sesionId) {
        const { data, error } = await this.supabaseService.client
            .from('chat_mensajes')
            .select('*')
            .eq('sesion_id', sesionId)
            .order('creado_en', { ascending: true });
        if (error)
            throw new common_1.BadRequestException(error.message);
        return data ?? [];
    }
    async cerrarSesion(sesionId) {
        const mensajes = await this.obtenerMensajes(sesionId);
        let resumen = null;
        if (mensajes.length >= 2) {
            try {
                const texto = mensajes
                    .map((m) => `${m.rol === 'usuario' ? 'Paciente' : 'Asistente'}: ${m.contenido}`)
                    .join('\n');
                const res = await this.groq.chat.completions.create({
                    model: MODELO,
                    max_tokens: 150,
                    messages: [
                        { role: 'system', content: 'Resume consultas médicas en 2-3 líneas en español.' },
                        { role: 'user', content: `Resume esta consulta médica (síntomas, recomendación, urgencia):\n\n${texto}` },
                    ],
                });
                resumen = res.choices[0].message.content ?? null;
            }
            catch { }
        }
        const { data, error } = await this.supabaseService.client
            .from('chat_sesiones')
            .update({ cerrada_en: new Date().toISOString(), resumen })
            .eq('id', sesionId)
            .select()
            .single();
        if (error)
            throw new common_1.BadRequestException(error.message);
        return data;
    }
    async obtenerContextoPaciente(pacienteId) {
        const [{ data: paciente }, { data: historial }, { data: citas }] = await Promise.all([
            this.supabaseService.client
                .from('pacientes')
                .select('fecha_nacimiento, genero, tipo_sangre, perfiles(nombre_completo)')
                .eq('id', pacienteId)
                .single(),
            this.supabaseService.client
                .from('historial_medico')
                .select('id, sintomas, diagnostico, tratamiento, fecha_registro')
                .eq('paciente_id', pacienteId)
                .order('fecha_registro', { ascending: false })
                .limit(5),
            this.supabaseService.client
                .from('citas')
                .select('fecha, motivo, doctores(especialidades(nombre))')
                .eq('paciente_id', pacienteId)
                .eq('estado', 'completada')
                .order('fecha', { ascending: false })
                .limit(4),
        ]);
        const nombre = paciente?.perfiles?.nombre_completo || 'Paciente';
        const edad = paciente?.fecha_nacimiento
            ? `${Math.floor((Date.now() - new Date(paciente.fecha_nacimiento).getTime()) / 31536000000)} años`
            : 'No registrada';
        let ctx = `PACIENTE: ${nombre} | Edad: ${edad} | Género: ${paciente?.genero || 'N/R'} | Sangre: ${paciente?.tipo_sangre || 'N/R'}\n`;
        if (historial && historial.length > 0) {
            const ids = historial.map((h) => h.id);
            const { data: recetas } = await this.supabaseService.client
                .from('recetas')
                .select('medicamento, dosis, frecuencia')
                .in('historial_id', ids)
                .limit(8);
            ctx += '\nHISTORIAL:\n';
            historial.forEach((h) => {
                ctx += `• ${new Date(h.fecha_registro).toLocaleDateString('es-ES')}: ${h.sintomas || ''} → ${h.diagnostico || 'sin diagnóstico'}\n`;
            });
            if (recetas && recetas.length > 0) {
                ctx += '\nMEDICAMENTOS:\n';
                recetas.forEach((r) => { ctx += `• ${r.medicamento} ${r.dosis || ''} ${r.frecuencia || ''}\n`; });
            }
        }
        if (citas && citas.length > 0) {
            ctx += '\nCITAS PREVIAS:\n';
            citas.forEach((c) => {
                const esp = c.doctores?.especialidades?.nombre || '';
                ctx += `• ${c.fecha} (${esp}): ${c.motivo || 'N/A'}\n`;
            });
        }
        return ctx;
    }
    async chat(pacienteId, sesionId, mensaje) {
        try {
            const sesion = sesionId
                ? await this.obtenerSesion(sesionId)
                : await this.iniciarSesion(pacienteId);
            const [contexto, mensajesDB] = await Promise.all([
                this.obtenerContextoPaciente(pacienteId),
                this.obtenerMensajes(sesion.id),
            ]);
            const systemPrompt = `${SISTEMA_PROMPT}\n\n${contexto}`;
            const historial = mensajesDB.slice(-18).map(m => ({
                role: m.rol === 'usuario' ? 'user' : 'assistant',
                content: m.contenido,
            }));
            let fullText;
            try {
                const res = await this.groq.chat.completions.create({
                    model: MODELO,
                    max_tokens: 450,
                    temperature: 0.7,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        ...historial,
                        { role: 'user', content: mensaje },
                    ],
                });
                fullText = res.choices[0].message.content ?? '';
            }
            catch (groqErr) {
                const detail = groqErr?.error?.message || groqErr?.message || 'Error desconocido';
                console.error('[IA] Groq error:', detail);
                throw new common_1.InternalServerErrorException(`Error IA: ${detail}`);
            }
            const metaMatch = fullText.match(/\[META:(.*?)\]/s);
            let meta = { urgencia: 'normal', especialidad: 'Medicina General', agendar: false };
            let respuesta = fullText;
            if (metaMatch) {
                try {
                    meta = JSON.parse(metaMatch[1]);
                }
                catch { }
                respuesta = fullText.replace(/\n?\[META:.*?\]/s, '').trim();
            }
            await this.supabaseService.client.from('chat_mensajes').insert([
                { sesion_id: sesion.id, rol: 'usuario', contenido: mensaje },
                {
                    sesion_id: sesion.id, rol: 'asistente', contenido: respuesta,
                    metadata: {
                        urgencia: meta.urgencia,
                        especialidad_sugerida: meta.especialidad,
                        recomienda_agendar: meta.agendar,
                        es_emergencia: meta.urgencia === 'emergencia',
                    },
                },
            ]);
            return {
                sesion_id: sesion.id,
                respuesta,
                urgencia: meta.urgencia,
                especialidad_sugerida: meta.especialidad,
                recomienda_agendar: meta.agendar,
                es_emergencia: meta.urgencia === 'emergencia',
            };
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException || err instanceof common_1.InternalServerErrorException)
                throw err;
            throw new common_1.InternalServerErrorException(err.message || 'Error en el servicio de IA');
        }
    }
};
exports.IaService = IaService;
exports.IaService = IaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        config_1.ConfigService])
], IaService);
//# sourceMappingURL=ia.service.js.map