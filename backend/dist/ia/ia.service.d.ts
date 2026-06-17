import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
export declare class IaService {
    private readonly supabaseService;
    private readonly configService;
    private groq;
    constructor(supabaseService: SupabaseService, configService: ConfigService);
    iniciarSesion(pacienteId: string): Promise<any>;
    obtenerSesion(sesionId: string): Promise<any>;
    obtenerMensajes(sesionId: string): Promise<any[]>;
    cerrarSesion(sesionId: string): Promise<any>;
    private obtenerContextoPaciente;
    chat(pacienteId: string, sesionId: string | undefined, mensaje: string): Promise<{
        sesion_id: any;
        respuesta: string;
        urgencia: string;
        especialidad_sugerida: string;
        recomienda_agendar: boolean;
        es_emergencia: boolean;
    }>;
}
