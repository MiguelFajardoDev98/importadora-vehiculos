import { Request, Response, NextFunction } from 'express';

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export function correlationMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incomingCorrelationId = req.headers['x-correlation-id'] as string;
  const correlationId = incomingCorrelationId || generateUUID();
  
  (req as any).correlationId = correlationId;
  (req as any).serviceName = 'unknown';
  
  next();
}

export function logWithCorrelation(req: Request, message: string): void {
  const correlationId = (req as any).correlationId;
  const serviceName = (req as any).serviceName || 'unknown';
  console.log(`[${new Date().toISOString()}] [${correlationId}] [${serviceName}] ${message}`);
}

export function addCorrelationHeader(res: Response, correlationId: string): void {
  res.setHeader('X-Correlation-ID', correlationId);
}