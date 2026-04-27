import { Router, Request, Response } from 'express';
import { pedidoService } from '../services/PedidoService';
import { logWithCorrelation, addCorrelationHeader } from '../middleware/CorrelationMiddleware';
import { IApiResponse } from '../interfaces/IContracts';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const correlationId = (req as any).correlationId;
  (req as any).serviceName = 'pedido';
  
  const { vehiculoId, cantidad } = req.body;
  
  logWithCorrelation(req, `POST /pedido - Vehículo: ${vehiculoId}, Cantidad: ${cantidad}`);
  
  if (!vehiculoId || !cantidad) {
    logWithCorrelation(req, `POST /pedido - ERROR 400 - Faltan datos requeridos`);
    const response: IApiResponse = {
      success: false,
      error: 'Faltan datos requeridos (vehiculoId, cantidad)',
      correlationId,
      timestamp: new Date().toISOString()
    };
    addCorrelationHeader(res, correlationId);
    res.status(400).json(response);
    return;
  }
  
  const result = pedidoService.create(vehiculoId, cantidad, correlationId);
  
  if (result.success) {
    logWithCorrelation(req, `POST /pedido - ÉXITO: ${result.data?.id}`);
    const response: IApiResponse = {
      success: true,
      data: result.data,
      message: 'Pedido creado exitosamente',
      correlationId,
      timestamp: new Date().toISOString()
    };
    addCorrelationHeader(res, correlationId);
    res.status(201).json(response);
  } else {
    const statusCode = result.error?.includes('no encontrado') ? 404 : 400;
    logWithCorrelation(req, `POST /pedido - ERROR ${statusCode}: ${result.error}`);
    const response: IApiResponse = {
      success: false,
      error: result.error,
      correlationId,
      timestamp: new Date().toISOString()
    };
    addCorrelationHeader(res, correlationId);
    res.status(statusCode).json(response);
  }
});

router.get('/', (req: Request, res: Response) => {
  const correlationId = (req as any).correlationId;
  (req as any).serviceName = 'pedido';
  
  logWithCorrelation(req, `GET /pedidos - Lista solicitada`);
  
  const pedidos = pedidoService.getAll();
  
  const response: IApiResponse = {
    success: true,
    data: pedidos,
    correlationId,
    timestamp: new Date().toISOString()
  };
  
  addCorrelationHeader(res, correlationId);
  res.json(response);
});

export default router;