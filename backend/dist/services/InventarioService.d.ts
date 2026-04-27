import { IVehiculo } from '../interfaces/IContracts';
export declare class InventarioService {
    private inventario;
    getAll(): IVehiculo[];
    getById(id: string): IVehiculo | undefined;
    updateQuantity(id: string, cantidad: number): boolean;
    checkAvailability(id: string, cantidad: number): boolean;
}
export declare const inventarioService: InventarioService;
//# sourceMappingURL=InventarioService.d.ts.map