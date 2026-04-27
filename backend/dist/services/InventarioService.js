"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventarioService = exports.InventarioService = void 0;
class InventarioService {
    constructor() {
        this.inventario = [
            { id: 'V001', marca: 'Toyota', modelo: 'Land Cruiser', ano: 2024, precio: 85000, cantidad: 5 },
            { id: 'V002', marca: 'Mercedes-Benz', modelo: 'G-Class', ano: 2024, precio: 145000, cantidad: 3 },
            { id: 'V003', marca: 'BMW', modelo: 'X7', ano: 2024, precio: 95000, cantidad: 4 },
            { id: 'V004', marca: 'Porsche', modelo: 'Cayenne', ano: 2024, precio: 120000, cantidad: 2 },
            { id: 'V005', marca: 'Audi', modelo: 'Q8', ano: 2024, precio: 88000, cantidad: 6 },
        ];
    }
    getAll() {
        return this.inventario;
    }
    getById(id) {
        return this.inventario.find(v => v.id === id);
    }
    updateQuantity(id, cantidad) {
        const vehiculo = this.inventario.find(v => v.id === id);
        if (vehiculo && vehiculo.cantidad >= cantidad) {
            vehiculo.cantidad -= cantidad;
            return true;
        }
        return false;
    }
    checkAvailability(id, cantidad) {
        const vehiculo = this.inventario.find(v => v.id === id);
        return vehiculo ? vehiculo.cantidad >= cantidad : false;
    }
}
exports.InventarioService = InventarioService;
exports.inventarioService = new InventarioService();
//# sourceMappingURL=InventarioService.js.map