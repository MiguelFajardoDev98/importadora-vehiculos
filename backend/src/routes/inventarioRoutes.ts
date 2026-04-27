import { Router, Request, Response } from 'express';
import { inventarioService } from '../services/InventarioService';
import { logWithCorrelation, addCorrelationHeader } from '../middleware/CorrelationMiddleware';
import { IApiResponse } from '../interfaces/IContracts';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const correlationId = (req as any).correlationId;
  (req as any).serviceName = 'inventario';
  
  logWithCorrelation(req, `GET /inventario - Catálogo solicitado`);
  
  const inventario = inventarioService.getAll();
  
  const response: IApiResponse = {
    success: true,
    data: inventario,
    correlationId,
    timestamp: new Date().toISOString()
  };
  
  addCorrelationHeader(res, correlationId);
  res.json(response);
});

export default router;