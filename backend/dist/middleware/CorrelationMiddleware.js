"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.correlationMiddleware = correlationMiddleware;
exports.logWithCorrelation = logWithCorrelation;
exports.addCorrelationHeader = addCorrelationHeader;
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
function correlationMiddleware(req, res, next) {
    const incomingCorrelationId = req.headers['x-correlation-id'];
    const correlationId = incomingCorrelationId || generateUUID();
    req.correlationId = correlationId;
    req.serviceName = 'unknown';
    next();
}
function logWithCorrelation(req, message) {
    const correlationId = req.correlationId;
    const serviceName = req.serviceName || 'unknown';
    console.log(`[${new Date().toISOString()}] [${correlationId}] [${serviceName}] ${message}`);
}
function addCorrelationHeader(res, correlationId) {
    res.setHeader('X-Correlation-ID', correlationId);
}
//# sourceMappingURL=CorrelationMiddleware.js.map