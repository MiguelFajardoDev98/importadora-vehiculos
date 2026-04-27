"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
const PORT = 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
function correlationMiddleware(req, _res, next) {
    const incomingCorrelationId = req.headers['x-correlation-id'];
    const correlationId = incomingCorrelationId || generateUUID();
    req.correlationId = correlationId;
    next();
}
app.use(correlationMiddleware);
const inventario = [
    { id: 'V001', marca: 'Toyota', modelo: 'Land Cruiser', ano: 2024, precio: 85000, cantidad: 5 },
    { id: 'V002', marca: 'Mercedes-Benz', modelo: 'G-Class', ano: 2024, precio: 145000, cantidad: 3 },
    { id: 'V003', marca: 'BMW', modelo: 'X7', ano: 2024, precio: 95000, cantidad: 4 },
    { id: 'V004', marca: 'Porsche', modelo: 'Cayenne', ano: 2024, precio: 120000, cantidad: 2 },
    { id: 'V005', marca: 'Audi', modelo: 'Q8', ano: 2024, precio: 88000, cantidad: 6 },
];
const pedidos = [];
const listaAduanas = [
    'Aduana Central - En proceso de nacionalización',
    'Aduana Norte - Documentación en revisión',
    'Aduana Portuaria - Pendiente de desembarque',
    'Aduana Aérea - Verificación de componentes',
];
function logWithCorrelation(req, message) {
    const correlationId = req.correlationId;
    console.log(`[${new Date().toISOString()}] [${correlationId}] ${message}`);
}
app.get('/inventario', (req, res) => {
    logWithCorrelation(req, 'GET /inventario - Catálogo consultado');
    res.setHeader('X-Correlation-ID', req.correlationId);
    res.json({
        success: true,
        data: inventario,
        total: inventario.length,
        timestamp: new Date().toISOString()
    });
});
app.get('/aduanas', (req, res) => {
    const correlationId = req.correlationId;
    const randomError = Math.random() < 0.3;
    const randomLatency = Math.random() * 3000;
    logWithCorrelation(req, `GET /aduanas - Solicitud recibida (error: ${randomError}, latencia: ${randomLatency.toFixed(0)}ms)`);
    setTimeout(() => {
        if (randomError) {
            logWithCorrelation(req, 'GET /aduanas - ERROR 500 (simulación de fallo)');
            res.setHeader('X-Correlation-ID', correlationId);
            res.status(500).json({
                success: false,
                error: 'Error en servicio de aduanas',
                message: 'El servicio de aduanas no está disponible temporalmente',
                correlationId
            });
        }
        else {
            logWithCorrelation(req, 'GET /aduanas - ÉXITO');
            res.setHeader('X-Correlation-ID', correlationId);
            res.json({
                success: true,
                data: listaAduanas,
                timestamp: new Date().toISOString(),
                correlationId
            });
        }
    }, randomLatency);
});
app.post('/pedido', (req, res) => {
    const correlationId = req.correlationId;
    const { vehiculoId, cantidad } = req.body;
    logWithCorrelation(req, `POST /pedido - Vehículo: ${vehiculoId}, Cantidad: ${cantidad}`);
    const vehiculo = inventario.find(v => v.id === vehiculoId);
    if (!vehiculo) {
        logWithCorrelation(req, `POST /pedido - ERROR 404 - Vehículo ${vehiculoId} no encontrado`);
        res.setHeader('X-Correlation-ID', correlationId);
        res.status(404).json({
            success: false,
            error: 'Vehículo no encontrado',
            correlationId
        });
        return;
    }
    if (vehiculo.cantidad < cantidad) {
        logWithCorrelation(req, `POST /pedido - ERROR 400 - Stock insuficiente para ${vehiculoId}`);
        res.setHeader('X-Correlation-ID', correlationId);
        res.status(400).json({
            success: false,
            error: 'Cantidad insuficiente en inventario',
            correlationId
        });
        return;
    }
    const nuevoPedido = {
        id: `P${Date.now()}`,
        vehiculoId,
        cantidad,
        fecha: new Date().toISOString(),
        estado: 'Pendiente de aprobación',
        correlationId
    };
    pedidos.push(nuevoPedido);
    vehiculo.cantidad -= cantidad;
    logWithCorrelation(req, `POST /pedido - Creado exitosamente: ${nuevoPedido.id}`);
    res.setHeader('X-Correlation-ID', correlationId);
    res.status(201).json({
        success: true,
        data: nuevoPedido,
        message: 'Pedido creado exitosamente',
        correlationId
    });
});
app.get('/pedidos', (req, res) => {
    res.setHeader('X-Correlation-ID', req.correlationId);
    res.json({
        success: true,
        data: pedidos
    });
});
app.get('/health', (req, res) => {
    res.setHeader('X-Correlation-ID', req.correlationId);
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});
app.listen(PORT, () => {
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║         AUTOIMPORT PRO - BACKEND SOA                    ║');
    console.log('╠══════════════════════════════════════════════════════════╣');
    console.log(`║  Servidor iniciado en http://localhost:${PORT}              ║`);
    console.log('╠══════════════════════════════════════════════════════════╣');
    console.log('║  Endpoints disponibles:                                  ║');
    console.log('║    GET  /inventario   - Catálogo de vehículos            ║');
    console.log('║    GET  /aduanas      - Estado de servicios (30% error)   ║');
    console.log('║    POST /pedido       - Crear pedido de importación      ║');
    console.log('║    GET  /pedidos      - Lista de pedidos                 ║');
    console.log('║    GET  /health       - Health check                     ║');
    console.log('╠══════════════════════════════════════════════════════════╣');
    console.log('║  Correlation IDs habilitados para trazabilidad            ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
});
//# sourceMappingURL=server.js.map