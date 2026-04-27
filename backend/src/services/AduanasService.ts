import { IAduanasResponse } from '../interfaces/IContracts';

export class AduanasService {
  private listaAduanas: string[] = [
    'Aduana Central - En proceso de nacionalización',
    'Aduana Norte - Documentación en revisión',
    'Aduana Portuaria - Pendiente de desembarque',
    'Aduana Aérea - Verificación de componentes',
  ];

  private errorProbability: number = 0.3;
  private maxLatency: number = 3000;

  setErrorProbability(prob: number): void {
    this.errorProbability = prob;
  }

  setMaxLatency(ms: number): void {
    this.maxLatency = ms;
  }

  async getStatus(correlationId: string): Promise<IAduanasResponse> {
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
        } else {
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

  getMockData(): string[] {
    return this.listaAduanas;
  }
}

export const aduanasService = new AduanasService();