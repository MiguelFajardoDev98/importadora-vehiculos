import { Router, Request, Response } from 'express';
import { getCircuitBreaker } from '../core/CircuitBreaker';
import { logWithCorrelation, addCorrelationHeader } from '../middleware/CorrelationMiddleware';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const correlationId = (req as any).correlationId;
  (req as any).serviceName = 'health';
  
  logWithCorrelation(req, `GET /health - Health check`);
  
  const response = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    correlationId
  };
  
  addCorrelationHeader(res, correlationId);
  res.json(response);
});

router.get('/circuit', (req: Request, res: Response) => {
  const correlationId = (req as any).correlationId;
  (req as any).serviceName = 'health';
  
  const circuitBreaker = getCircuitBreaker();
  const stats = circuitBreaker.getStats();
  
  logWithCorrelation(req, `GET /health/circuit - Estado: ${stats.state}`);
  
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
  
  addCorrelationHeader(res, correlationId);
  res.json(response);
});

router.post('/circuit/reset', (req: Request, res: Response) => {
  const correlationId = (req as any).correlationId;
  (req as any).serviceName = 'health';
  
  const circuitBreaker = getCircuitBreaker();
  circuitBreaker.reset();
  
  logWithCorrelation(req, `POST /health/circuit/reset - Circuit reseteado manualmente`);
  
  const response = {
    success: true,
    message: 'Circuit Breaker reseteado',
    correlationId,
    timestamp: new Date().toISOString()
  };
  
  addCorrelationHeader(res, correlationId);
  res.json(response);
});

export default router;