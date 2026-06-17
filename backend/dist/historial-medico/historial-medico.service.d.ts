import { SupabaseService } from '../supabase/supabase.service';
import { NotificacionesService } from '../notificaciones/notificaciones.service';
import { AuditoriaService } from '../auditoria/auditoria.service';
export declare class HistorialMedicoService {
    private readonly supabaseService;
    private readonly notificacionesService;
    private readonly auditoriaService;
    constructor(supabaseService: SupabaseService, notificacionesService: NotificacionesService, auditoriaService: AuditoriaService);
    private audit;
    findAll(pacienteId?: string, doctorId?: string): Promise<any[]>;
    findOne(id: string): Promise<any>;
    create(body: any): Promise<any>;
    private notificarPaciente;
    update(id: string, body: any): Promise<any>;
    remove(id: string): Promise<{
        success: boolean;
    }>;
    findRecetas(historialId: string): Promise<any[]>;
    createReceta(body: any): Promise<any>;
    updateReceta(id: string, body: any): Promise<any>;
    removeReceta(id: string): Promise<{
        success: boolean;
    }>;
}
