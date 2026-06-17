import { IaService } from './ia.service';
export declare class IaController {
    private readonly iaService;
    constructor(iaService: IaService);
    chat(body: {
        mensaje: string;
        paciente_id: string;
        sesion_id?: string;
    }): Promise<{
        sesion_id: any;
        respuesta: string;
        urgencia: string;
        especialidad_sugerida: string;
        recomienda_agendar: boolean;
        es_emergencia: boolean;
    }>;
    iniciarSesion(body: {
        paciente_id: string;
    }): Promise<any>;
    obtenerMensajes(id: string): Promise<any[]>;
    cerrarSesion(id: string): Promise<any>;
}
