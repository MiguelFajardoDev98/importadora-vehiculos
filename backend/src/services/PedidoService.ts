import { IPedido, IVehiculo } from '../interfaces/IContracts';
import { inventarioService } from './InventarioService';

export class PedidoService {
  private pedidos: IPedido[] = [];

  create(vehiculoId: string, cantidad: number, correlationId: string): { success: boolean; data?: IPedido; error?: string } {
    const vehiculo = inventarioService.getById(vehiculoId);

    if (!vehiculo) {
      return {
        success: false,
        error: `Vehículo ${vehiculoId} no encontrado`
      };
    }

    if (!inventarioService.checkAvailability(vehiculoId, cantidad)) {
      return {
        success: false,
        error: 'Cantidad insuficiente en inventario'
      };
    }

    inventarioService.updateQuantity(vehiculoId, cantidad);

    const nuevoPedido: IPedido = {
      id: `P${Date.now()}`,
      vehiculoId,
      cantidad,
      fecha: new Date().toISOString(),
      estado: 'Pendiente de aprobación',
      correlationId
    };

    this.pedidos.push(nuevoPedido);

    return {
      success: true,
      data: nuevoPedido
    };
  }

  getAll(): IPedido[] {
    return this.pedidos;
  }

  getById(id: string): IPedido | undefined {
    return this.pedidos.find(p => p.id === id);
  }
}

export const pedidoService = new PedidoService();