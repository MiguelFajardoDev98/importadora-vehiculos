import { CorsOptions } from 'cors';

export const corsOptions: CorsOptions = {
  origin: process.env.CORS_ORIGIN || 'https://miguelfajardodev98.github.io',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-ID'],
  exposedHeaders: ['X-Correlation-ID'],
  credentials: true,
  maxAge: 86400
};

export const appConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  corsOrigin: process.env.CORS_ORIGIN || 'https://miguelfajardodev98.github.io',
  nodeEnv: process.env.NODE_ENV || 'development',
  circuitBreaker: {
    failureThreshold: parseInt(process.env.CB_FAILURE_THRESHOLD || '3', 10),
    resetTimeout: parseInt(process.env.CB_RESET_TIMEOUT || '5000', 10),
    requestTimeout: parseInt(process.env.CB_REQUEST_TIMEOUT || '2000', 10)
  }
};