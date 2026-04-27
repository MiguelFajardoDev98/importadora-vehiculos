"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aduanasService = exports.AduanasService = void 0;
class AduanasService {
    constructor() {
        this.listaAduanas = [
            'Aduana Central - En proceso de nacionalización',
            'Aduana Norte - Documentación en revisión',
            'Aduana Portuaria - Pendiente de desembarque',
            'Aduana Aérea - Verificación de componentes',
        ];
        this.errorProbability = 0.3;
        this.maxLatency = 3000;
    }
    setErrorProbability(prob) {
        this.errorProbability = prob;
    }
    setMaxLatency(ms) {
        this.maxLatency = ms;
    }
    async getStatus(correlationId) {
        const shouldError = Math.random() < this.errorProbability;
        const latency = Math.random() * this.maxLatency;
        return new Promise((resolve) => {
            setTimeout(() => {
                if (shouldError) {
                    resolve({
                        success: false,
                        error: 'Error en servicio de aduanas',
                        message: 'El servicio de aduanas no está disponible temporalmente',
                        correlationId,
                        timestamp: new Date().toISOString()
                    });
                }
                else {
                    resolve({
                        success: true,
                        data: this.listaAduanas,
                        correlationId,
                        timestamp: new Date().toISOString()
                    });
                }
            }, latency);
        });
    }
    getMockData() {
        return this.listaAduanas;
    }
}
exports.AduanasService = AduanasService;
exports.aduanasService = new AduanasService();
//# sourceMappingURL=AduanasService.js.map