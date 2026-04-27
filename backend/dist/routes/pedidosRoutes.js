"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const PedidoService_1 = require("../services/PedidoService");
const CorrelationMiddleware_1 = require("../middleware/CorrelationMiddleware");
const router = (0, express_1.Router)();
router.post('/', (req, res) => {
    const correlationId = req.correlationId;
    req.serviceName = 'pedido';
    const { vehiculoId, cantidad } = req.body;
    (0, CorrelationMiddleware_1.logWithCorrelation)(req, `POST /pedido - Vehículo: ${vehiculoId}, Cantidad: ${cantidad}`);
    if (!vehiculoId || !cantidad) {
        (0, CorrelationMiddleware_1.logWithCorrelation)(req, `POST /pedido - ERROR 400 - Faltan datos requeridos`);
        const response = {
            success: false,
            error: 'Faltan datos requeridos (vehiculoId, cantidad)',
            correlationId,
            timestamp: new Date().toISOString()
        };
        (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
        res.status(400).json(response);
        return;
    }
    const result = PedidoService_1.pedidoService.create(vehiculoId, cantidad, correlationId);
    if (result.success) {
        (0, CorrelationMiddleware_1.logWithCorrelation)(req, `POST /pedido - ÉXITO: ${result.data?.id}`);
        const response = {
            success: true,
            data: result.data,
            message: 'Pedido creado exitosamente',
            correlationId,
            timestamp: new Date().toISOString()
        };
        (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
        res.status(201).json(response);
    }
    else {
        const statusCode = result.error?.includes('no encontrado') ? 404 : 400;
        (0, CorrelationMiddleware_1.logWithCorrelation)(req, `POST /pedido - ERROR ${statusCode}: ${result.error}`);
        const response = {
            success: false,
            error: result.error,
            correlationId,
            timestamp: new Date().toISOString()
        };
        (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
        res.status(statusCode).json(response);
    }
});
router.get('/', (req, res) => {
    const correlationId = req.correlationId;
    req.serviceName = 'pedido';
    (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /pedidos - Lista solicitada`);
    const pedidos = PedidoService_1.pedidoService.getAll();
    const response = {
        success: true,
        data: pedidos,
        correlationId,
        timestamp: new Date().toISOString()
    };
    (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
    res.json(response);
});
exports.default = router;
//# sourceMappingURL=pedidosRoutes.js.map