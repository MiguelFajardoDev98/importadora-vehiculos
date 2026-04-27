import { IPedido } from '../interfaces/IContracts';
export declare class PedidoService {
    private pedidos;
    create(vehiculoId: string, cantidad: number, correlationId: string): {
        success: boolean;
        data?: IPedido;
        error?: string;
    };
    getAll(): IPedido[];
    getById(id: string): IPedido | undefined;
}
export declare const pedidoService: PedidoService;
//# sourceMappingURL=PedidoService.d.ts.map