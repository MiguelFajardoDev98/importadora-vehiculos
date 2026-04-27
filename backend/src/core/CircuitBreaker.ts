import { Request, Response, NextFunction } from 'express';
import { IFallbackResponse } from '../interfaces/IContracts';

export enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN'
}

export interface CircuitBreakerOptions {
  failureThreshold: number;
  resetTimeout: number;
  requestTimeout: number;
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failures: number = 0;
  private successes: number = 0;
  private lastFailureTime: number | null = null;
  private nextAttempt: number | null = null;
  private options: CircuitBreakerOptions;

  constructor(options: Partial<CircuitBreakerOptions> = {}) {
    this.options = {
      failureThreshold: options.failureThreshold || 3,
      resetTimeout: options.resetTimeout || 5000,
      requestTimeout: options.requestTimeout || 2000
    };
  }

  getState(): CircuitState {
    return this.state;
  }

  getOptions(): CircuitBreakerOptions {
    return this.options;
  }

  getStats() {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      nextAttempt: this.nextAttempt,
      options: this.options
    };
  }

  canExecute(): boolean {
    if (this.state === CircuitState.CLOSED) {
      return true;
    }

    if (this.state === CircuitState.OPEN) {
      const now = Date.now();
      if (this.nextAttempt && now >= this.nextAttempt) {
        this.transitionToHalfOpen();
        return true;
      }
      return false;
    }

    if (this.state === CircuitState.HALF_OPEN) {
      return true;
    }

    return false;
  }

  async execute<T>(
    correlationId: string,
    serviceName: string,
    fn: () => Promise<T>
  ): Promise<T> {
    if (!this.canExecute()) {
      throw {
        isCircuitOpen: true,
        service: serviceName,
        retryAfter: this.nextAttempt ? this.nextAttempt - Date.now() : this.options.resetTimeout,
        correlationId
      };
    }

    return new Promise(async (resolve, reject) => {
      const timeoutId = setTimeout(() => {
        this.onFailure(correlationId);
        reject({
          isTimeout: true,
          service: serviceName,
          correlationId
        });
      }, this.options.requestTimeout);

      try {
        const result = await fn();
        clearTimeout(timeoutId);
        this.onSuccess();
        resolve(result);
      } catch (error) {
        clearTimeout(timeoutId);
        this.onFailure(correlationId);
        reject(error);
      }
    });
  }

  onSuccess(): void {
    this.successes++;

    if (this.state === CircuitState.HALF_OPEN) {
      this.successes++;
      if (this.successes >= 2) {
        this.transitionToClosed();
      }
    }
  }

  onFailure(correlationId?: string): void {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.state === CircuitState.HALF_OPEN) {
      this.transitionToOpen();
      return;
    }

    if (this.state === CircuitState.CLOSED) {
      if (this.failures >= this.options.failureThreshold) {
        this.transitionToOpen();
      }
    }
  }

  private transitionToOpen(): void {
    if (this.state !== CircuitState.OPEN) {
      this.state = CircuitState.OPEN;
      this.nextAttempt = Date.now() + this.options.resetTimeout;
      console.log(`[CircuitBreaker] State transitioned to OPEN. Retry after ${this.options.resetTimeout}ms`);
    }
  }

  private transitionToHalfOpen(): void {
    this.state = CircuitState.HALF_OPEN;
    this.successes = 0;
    console.log(`[CircuitBreaker] State transitioned to HALF_OPEN`);
  }

  private transitionToClosed(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.nextAttempt = null;
    console.log(`[CircuitBreaker] State transitioned to CLOSED`);
  }

  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.lastFailureTime = null;
    this.nextAttempt = null;
    console.log(`[CircuitBreaker] Manual reset performed`);
  }

  generateFallbackResponse(correlationId: string, serviceName: string): IFallbackResponse {
    return {
      status: 'degraded',
      service: serviceName,
      message: `Servicio ${serviceName} temporalmente degradado`,
      fallbackData: ['Validación local en proceso'],
      correlationId,
      retryAfter: this.nextAttempt ? this.nextAttempt - Date.now() : this.options.resetTimeout,
      timestamp: new Date().toISOString()
    };
  }
}

let circuitBreakerInstance: CircuitBreaker | null = null;

export function getCircuitBreaker(): CircuitBreaker {
  if (!circuitBreakerInstance) {
    circuitBreakerInstance = new CircuitBreaker({
      failureThreshold: 3,
      resetTimeout: 5000,
      requestTimeout: 2000
    });
  }
  return circuitBreakerInstance;
}

export function createCircuitBreaker(options?: Partial<CircuitBreakerOptions>): CircuitBreaker {
  return new CircuitBreaker(options);
}