import { CorsOptions } from 'cors';
export declare const corsOptions: CorsOptions;
export declare const appConfig: {
    port: number;
    corsOrigin: string;
    nodeEnv: string;
    circuitBreaker: {
        failureThreshold: number;
        resetTimeout: number;
        requestTimeout: number;
    };
};
//# sourceMappingURL=appConfig.d.ts.map