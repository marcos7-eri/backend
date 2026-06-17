import { SupabaseService } from '../supabase/supabase.service';
export declare class EstadisticasService {
    private readonly supabaseService;
    constructor(supabaseService: SupabaseService);
    getResumen(): Promise<{
        kpis: {
            totalCitas: number;
            citasHoy: number;
            citasMes: number;
            tasaCancelacion: number;
            totalPacientes: number;
            totalDoctores: number;
        };
        porEstado: {
            estado: string;
            count: number;
        }[];
        porDia: {
            fecha: string;
            dia: string;
            citas: number;
        }[];
        doctoresActivos: {
            nombre: string;
            count: number;
        }[];
        pacientesPorMes: {
            mes: string;
            pacientes: number;
        }[];
    }>;
}
