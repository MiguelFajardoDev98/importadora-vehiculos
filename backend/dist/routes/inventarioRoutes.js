"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const InventarioService_1 = require("../services/InventarioService");
const CorrelationMiddleware_1 = require("../middleware/CorrelationMiddleware");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    const correlationId = req.correlationId;
    req.serviceName = 'inventario';
    (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /inventario - Catálogo solicitado`);
    const inventario = InventarioService_1.inventarioService.getAll();
    const response = {
        success: true,
        data: inventario,
        correlationId,
        timestamp: new Date().toISOString()
    };
    (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
    res.json(response);
});
exports.default = router;
//# sourceMappingURL=inventarioRoutes.js.map