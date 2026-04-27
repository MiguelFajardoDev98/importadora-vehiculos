"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CircuitBreaker = exports.CircuitState = void 0;
exports.getCircuitBreaker = getCircuitBreaker;
exports.createCircuitBreaker = createCircuitBreaker;
var CircuitState;
(function (CircuitState) {
    CircuitState["CLOSED"] = "CLOSED";
    CircuitState["OPEN"] = "OPEN";
    CircuitState["HALF_OPEN"] = "HALF_OPEN";
})(CircuitState || (exports.CircuitState = CircuitState = {}));
class CircuitBreaker {
    constructor(options = {}) {
        this.state = CircuitState.CLOSED;
        this.failures = 0;
        this.successes = 0;
        this.lastFailureTime = null;
        this.nextAttempt = null;
        this.options = {
            failureThreshold: options.failureThreshold || 3,
            resetTimeout: options.resetTimeout || 5000,
            requestTimeout: options.requestTimeout || 2000
        };
    }
    getState() {
        return this.state;
    }
    getOptions() {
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
    canExecute() {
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
    async execute(correlationId, serviceName, fn) {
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
            }
            catch (error) {
                clearTimeout(timeoutId);
                this.onFailure(correlationId);
                reject(error);
            }
        });
    }
    onSuccess() {
        this.successes++;
        if (this.state === CircuitState.HALF_OPEN) {
            this.successes++;
            if (this.successes >= 2) {
                this.transitionToClosed();
            }
        }
    }
    onFailure(correlationId) {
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
    transitionToOpen() {
        if (this.state !== CircuitState.OPEN) {
            this.state = CircuitState.OPEN;
            this.nextAttempt = Date.now() + this.options.resetTimeout;
            console.log(`[CircuitBreaker] State transitioned to OPEN. Retry after ${this.options.resetTimeout}ms`);
        }
    }
    transitionToHalfOpen() {
        this.state = CircuitState.HALF_OPEN;
        this.successes = 0;
        console.log(`[CircuitBreaker] State transitioned to HALF_OPEN`);
    }
    transitionToClosed() {
        this.state = CircuitState.CLOSED;
        this.failures = 0;
        this.successes = 0;
        this.nextAttempt = null;
        console.log(`[CircuitBreaker] State transitioned to CLOSED`);
    }
    reset() {
        this.state = CircuitState.CLOSED;
        this.failures = 0;
        this.successes = 0;
        this.lastFailureTime = null;
        this.nextAttempt = null;
        console.log(`[CircuitBreaker] Manual reset performed`);
    }
    generateFallbackResponse(correlationId, serviceName) {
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
exports.CircuitBreaker = CircuitBreaker;
let circuitBreakerInstance = null;
function getCircuitBreaker() {
    if (!circuitBreakerInstance) {
        circuitBreakerInstance = new CircuitBreaker({
            failureThreshold: 3,
            resetTimeout: 5000,
            requestTimeout: 2000
        });
    }
    return circuitBreakerInstance;
}
function createCircuitBreaker(options) {
    return new CircuitBreaker(options);
}
//# sourceMappingURL=CircuitBreaker.js.map