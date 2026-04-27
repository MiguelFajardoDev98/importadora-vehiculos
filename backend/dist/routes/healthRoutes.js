"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const CircuitBreaker_1 = require("../core/CircuitBreaker");
const CorrelationMiddleware_1 = require("../middleware/CorrelationMiddleware");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    const correlationId = req.correlationId;
    req.serviceName = 'health';
    (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /health - Health check`);
    const response = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        correlationId
    };
    (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
    res.json(response);
});
router.get('/circuit', (req, res) => {
    const correlationId = req.correlationId;
    req.serviceName = 'health';
    const circuitBreaker = (0, CircuitBreaker_1.getCircuitBreaker)();
    const stats = circuitBreaker.getStats();
    (0, CorrelationMiddleware_1.logWithCorrelation)(req, `GET /health/circuit - Estado: ${stats.state}`);
    const response = {
        success: true,
        data: {
            state: stats.state,
            failureCount: stats.failures,
            successCount: stats.successes,
            nextAttempt: stats.nextAttempt,
            options: stats.options
        },
        correlationId,
        timestamp: new Date().toISOString()
    };
    (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
    res.json(response);
});
router.post('/circuit/reset', (req, res) => {
    const correlationId = req.correlationId;
    req.serviceName = 'health';
    const circuitBreaker = (0, CircuitBreaker_1.getCircuitBreaker)();
    circuitBreaker.reset();
    (0, CorrelationMiddleware_1.logWithCorrelation)(req, `POST /health/circuit/reset - Circuit reseteado manualmente`);
    const response = {
        success: true,
        message: 'Circuit Breaker reseteado',
        correlationId,
        timestamp: new Date().toISOString()
    };
    (0, CorrelationMiddleware_1.addCorrelationHeader)(res, correlationId);
    res.json(response);
});
exports.default = router;
//# sourceMappingURL=healthRoutes.js.map