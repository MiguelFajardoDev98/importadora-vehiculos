import { IFallbackResponse } from '../interfaces/IContracts';
export declare enum CircuitState {
    CLOSED = "CLOSED",
    OPEN = "OPEN",
    HALF_OPEN = "HALF_OPEN"
}
export interface CircuitBreakerOptions {
    failureThreshold: number;
    resetTimeout: number;
    requestTimeout: number;
}
export declare class CircuitBreaker {
    private state;
    private failures;
    private successes;
    private lastFailureTime;
    private nextAttempt;
    private options;
    constructor(options?: Partial<CircuitBreakerOptions>);
    getState(): CircuitState;
    getOptions(): CircuitBreakerOptions;
    getStats(): {
        state: CircuitState;
        failures: number;
        successes: number;
        nextAttempt: number | null;
        options: CircuitBreakerOptions;
    };
    canExecute(): boolean;
    execute<T>(correlationId: string, serviceName: string, fn: () => Promise<T>): Promise<T>;
    onSuccess(): void;
    onFailure(correlationId?: string): void;
    private transitionToOpen;
    private transitionToHalfOpen;
    private transitionToClosed;
    reset(): void;
    generateFallbackResponse(correlationId: string, serviceName: string): IFallbackResponse;
}
export declare function getCircuitBreaker(): CircuitBreaker;
export declare function createCircuitBreaker(options?: Partial<CircuitBreakerOptions>): CircuitBreaker;
//# sourceMappingURL=CircuitBreaker.d.ts.map