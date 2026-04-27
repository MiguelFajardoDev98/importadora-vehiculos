"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AduanasService_1 = require("../services/AduanasService");
const CircuitBreaker_1 = require("../core/CircuitBreaker");
const CorrelationMiddleware_1 = require("../middleware/CorrelationMiddleware");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const correlationId = req.correlationId;
    req.serviceName = 'aduanas';
    const circuitBreaker = (0, CircuitBreaker_1.getCircuitBreaker)();
    (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /aduanas - Solicitud recibida`);
    let response;
    if (!circuitBreaker.canExecute()) {
        const fallback = circuitBreaker.generateFallbackResponse(correlationId, 'aduanas');
        (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /aduanas - Circuit OPEN, retornando fallback`);
        (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
        res.status(200).json(fallback);
        return;
    }
    try {
        const result = await circuitBreaker.execute(correlationId, 'aduanas', async () => {
            (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /aduanas - Ejecutando servicio`);
            return await AduanasService_1.aduanasService.getStatus(correlationId);
        });
        if (result.success) {
            response = {
                success: true,
                data: result.data,
                correlationId,
                timestamp: new Date().toISOString()
            };
            (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /aduanas - ÉXITO`);
        }
        else {
            throw { success: false, error: result.error, message: result.message };
        }
        (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
        res.status(200).json(response);
    }
    catch (error) {
        if (error.isCircuitOpen) {
            const fallback = circuitBreaker.generateFallbackResponse(correlationId, 'aduanas');
            (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /aduanas - Circuit OPEN (catch), retornando fallback`);
            (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
            res.status(200).json(fallback);
            return;
        }
        (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /aduanas - ERROR: ${error.error || error.message}`);
        response = {
            success: false,
            error: error.error || 'Error en servicio de aduanas',
            message: error.message,
            correlationId,
            timestamp: new Date().toISOString()
        };
        (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
        res.status(500).json(response);
    }
});
exports.default = router;
//# sourceMappingURL=aduanasRoutes.js.map