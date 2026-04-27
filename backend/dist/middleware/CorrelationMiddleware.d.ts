import { Request, Response, NextFunction } from 'express';
export declare function correlationMiddleware(req: Request, res: Response, next: NextFunction): void;
export declare function logWithCorrelation(req: Request, message: string): void;
export declare function addCorrelationHeader(res: Response, correlationId: string): void;
//# sourceMappingURL=CorrelationMiddleware.d.ts.map