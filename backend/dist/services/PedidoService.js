"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pedidoService = exports.PedidoService = void 0;
const InventarioService_1 = require("./InventarioService");
class PedidoService {
    constructor() {
        this.pedidos = [];
    }
    create(vehiculoId, cantidad, correlationId) {
        const vehiculo = InventarioService_1.inventarioService.getById(vehiculoId);
        if (!vehiculo) {
            return {
                success: false,
                error: `Vehículo ${vehiculoId} no encontrado`
            };
        }
        if (!InventarioService_1.inventarioService.checkAvailability(vehiculoId, cantidad)) {
            return {
                success: false,
                error: 'Cantidad insuficiente en inventario'
            };
        }
        InventarioService_1.inventarioService.updateQuantity(vehiculoId, cantidad);
        const nuevoPedido = {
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
    getAll() {
        return this.pedidos;
    }
    getById(id) {
        return this.pedidos.find(p => p.id === id);
    }
}
exports.PedidoService = PedidoService;
exports.pedidoService = new PedidoService();
//# sourceMappingURL=PedidoService.js.map