import { HistorialMedicoService } from './historial-medico.service';
export declare class HistorialMedicoController {
    private readonly historialMedicoService;
    constructor(historialMedicoService: HistorialMedicoService);
    findAll(pacienteId?: string, doctorId?: string): Promise<any[]>;
    findOne(id: string): Promise<any>;
    create(body: any): Promise<any>;
    update(id: string, body: any): Promise<any>;
    remove(id: string): Promise<{
        success: boolean;
    }>;
    findRecetas(id: string): Promise<any[]>;
    createReceta(body: any): Promise<any>;
    updateReceta(id: string, body: any): Promise<any>;
    removeReceta(id: string): Promise<{
        success: boolean;
    }>;
}
