import { Router, Request, Response } from 'express';
import { aduanasService } from '../services/AduanasService';
import { getCircuitBreaker } from '../core/CircuitBreaker';
import { logWithCorrelation, addCorrelationHeader } from '../middleware/CorrelationMiddleware';
import { IApiResponse } from '../interfaces/IContracts';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const correlationId = (req as any).correlationId;
  (req as any).serviceName = 'aduanas';
  
  const circuitBreaker = getCircuitBreaker();
  
  logWithCorrelation(req, `GET /aduanas - Solicitud recibida`);
  
  let response: IApiResponse;
  
  if (!circuitBreaker.canExecute()) {
    const fallback = circuitBreaker.generateFallbackResponse(correlationId, 'aduanas');
    logWithCorrelation(req, `GET /aduanas - Circuit OPEN, retornando fallback`);
    addCorrelationHeader(res, correlationId);
    res.status(200).json(fallback);
    return;
  }
  
  try {
    const result = await circuitBreaker.execute(
      correlationId,
      'aduanas',
      async () => {
        logWithCorrelation(req, `GET /aduanas - Ejecutando servicio`);
        return await aduanasService.getStatus(correlationId);
      }
    );
    
    if (result.success) {
      response = {
        success: true,
        data: result.data,
        correlationId,
        timestamp: new Date().toISOString()
      };
      logWithCorrelation(req, `GET /aduanas - ÉXITO`);
    } else {
      throw { success: false, error: result.error, message: result.message };
    }
    
    addCorrelationHeader(res, correlationId);
    res.status(200).json(response);
    
  } catch (error: any) {
    if (error.isCircuitOpen) {
      const fallback = circuitBreaker.generateFallbackResponse(correlationId, 'aduanas');
      logWithCorrelation(req, `GET /aduanas - Circuit OPEN (catch), retornando fallback`);
      addCorrelationHeader(res, correlationId);
      res.status(200).json(fallback);
      return;
    }
    
    logWithCorrelation(req, `GET /aduanas - ERROR: ${error.error || error.message}`);
    response = {
      success: false,
      error: error.error || 'Error en servicio de aduanas',
      message: error.message,
      correlationId,
      timestamp: new Date().toISOString()
    };
    addCorrelationHeader(res, correlationId);
    res.status(500).json(response);
  }
});

export default router;