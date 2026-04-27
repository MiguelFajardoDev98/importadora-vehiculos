import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { appConfig, corsOptions } from './config/appConfig';
import { correlationMiddleware } from './middleware/CorrelationMiddleware';
import inventarioRoutes from './routes/inventarioRoutes';
import aduanasRoutes from './routes/aduanasRoutes';
import pedidosRoutes from './routes/pedidosRoutes';
import healthRoutes from './routes/healthRoutes';

const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.use(correlationMiddleware);

app.use('/inventario', inventarioRoutes);
app.use('/aduanas', aduanasRoutes);
app.use('/pedido', pedidosRoutes);
app.use('/health', healthRoutes);

app.get('/', (req: Request, res: Response) => {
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

const PORT = appConfig.port;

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
  console.log(`║    Umbral de fallos: ${appConfig.circuitBreaker.failureThreshold}                                 ║`);
  console.log(`║    Timeout de reset: ${appConfig.circuitBreaker.resetTimeout}ms                        ║`);
  console.log(`║    Timeout de petición: ${appConfig.circuitBreaker.requestTimeout}ms                       ║`);
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  console.log('║  Correlation IDs: Habilitados para trazabilidad              ║');
  console.log(`║  CORS Origin: ${appConfig.corsOrigin}                              ║`);
  console.log('╚══════════════════════════════════════════════════════════════════╝');
});