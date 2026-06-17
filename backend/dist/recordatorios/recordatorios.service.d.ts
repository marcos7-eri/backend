import { SupabaseService } from '../supabase/supabase.service';
import { NotificacionesService } from '../notificaciones/notificaciones.service';
export declare class RecordatoriosService {
    private readonly supabaseService;
    private readonly notificacionesService;
    private readonly logger;
    constructor(supabaseService: SupabaseService, notificacionesService: NotificacionesService);
    enviarRecordatorios(): Promise<void>;
}
