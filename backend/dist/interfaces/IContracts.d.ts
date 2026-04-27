export interface IVehiculo {
    id: string;
    marca: string;
    modelo: string;
    ano: number;
    precio: number;
    cantidad: number;
}
export interface IPedido {
    id: string;
    vehiculoId: string;
    cantidad: number;
    fecha: string;
    estado: string;
    correlationId?: string;
}
export interface IAduanasResponse {
    success: boolean;
    data?: string[];
    error?: string;
    message?: string;
    correlationId: string;
    timestamp: string;
}
export interface IFallbackResponse {
    status: 'degraded';
    service: string;
    message: string;
    fallbackData: string[];
    correlationId: string;
    retryAfter: number;
    timestamp: string;
}
export interface IApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    correlationId: string;
    timestamp: string;
}
export interface ICircuitState {
    state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
    failureCount: number;
    lastFailureTime: number | null;
    nextAttempt: number | null;
}
export interface ICorrelationContext {
    correlationId: string;
    timestamp: string;
    service: string;
    status: 'success' | 'degraded' | 'error';
}
//# sourceMappingURL=IContracts.d.ts.map