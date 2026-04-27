"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const appConfig_1 = require("./config/appConfig");
const CorrelationMiddleware_1 = require("./middleware/CorrelationMiddleware");
const inventarioRoutes_1 = __importDefault(require("./routes/inventarioRoutes"));
const aduanasRoutes_1 = __importDefault(require("./routes/aduanasRoutes"));
const pedidosRoutes_1 = __importDefault(require("./routes/pedidosRoutes"));
const healthRoutes_1 = __importDefault(require("./routes/healthRoutes"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)(appConfig_1.corsOptions));
app.use(express_1.default.json());
app.use(CorrelationMiddleware_1.correlationMiddleware);
app.use('/inventario', inventarioRoutes_1.default);
app.use('/aduanas', aduanasRoutes_1.default);
app.use('/pedido', pedidosRoutes_1.default);
app.use('/health', healthRoutes_1.default);
app.get('/', (req, res) => {
    res.json({
        service: 'Importadora de Vehículos - API SOA',
        version: '1.0.0',
        endpoints: [
            'GET  /inventario   - Catálogo de vehículos',
            'GET  /aduanas    - Estado de servicios (30% error simulado)',
            'POST /pedido     - Crear pedido',
            'GET  /pedidos    - Lista de pedidos',
            'GET  /health     - Health check',
            'GET  /health/circuit - Estado del Circuit Breaker',
            'POST /health/circuit/reset - Reset Circuit Breaker'
        ],
        correlationIds: 'Habilitados en todas las respuestas'
    });
});
const PORT = appConfig_1.appConfig.port;
app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════════════════════════╗');
    console.log('║     IMPORTADORA DE VEHÍCULOS - BACKEND SOA                   ║');
    console.log('║              Arquitectura Desacoplada v1.0                   ║');
    console.log('╠══════════════════════════════════════════════════════════════════╣');
    console.log(`║  Servidor iniciado en http://localhost:${PORT}                   ║`);
    console.log('╠══════════════════════════════════════════════════════════════════╣');
    console.log('║  Endpoints disponibles:                                      ║');
    console.log('║    GET  /inventario     - Catálogo de vehículos             ║');
    console.log('║    GET  /aduanas       - Estado servicios (30% error)      ║');
    console.log('║    POST /pedido        - Crear pedido                     ║');
    console.log('║    GET  /pedidos       - Lista de pedidos                ║');
    console.log('║    GET  /health       - Health check                   ║');
    console.log('║    GET  /health/circuit - Estado Circuit Breaker        ║');
    console.log('║    POST /health/circuit/reset - Reset Circuit          ║');
    console.log('╠══════════════════════════════════════════════════════════════════╣');
    console.log('║  Circuit Breaker:                                           ║');
    console.log(`║    Umbral de fallos: ${appConfig_1.appConfig.circuitBreaker.failureThreshold}                                 ║`);
    console.log(`║    Timeout de reset: ${appConfig_1.appConfig.circuitBreaker.resetTimeout}ms                        ║`);
    console.log(`║    Timeout de petición: ${appConfig_1.appConfig.circuitBreaker.requestTimeout}ms                       ║`);
    console.log('╠══════════════════════════════════════════════════════════════════╣');
    console.log('║  Correlation IDs: Habilitados para trazabilidad              ║');
    console.log(`║  CORS Origin: ${appConfig_1.appConfig.corsOrigin}                              ║`);
    console.log('╚══════════════════════════════════════════════════════════════════╝');
});
//# sourceMappingURL=server.js.map