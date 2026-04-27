import { IAduanasResponse } from '../interfaces/IContracts';
export declare class AduanasService {
    private listaAduanas;
    private errorProbability;
    private maxLatency;
    setErrorProbability(prob: number): void;
    setMaxLatency(ms: number): void;
    getStatus(correlationId: string): Promise<IAduanasResponse>;
    getMockData(): string[];
}
export declare const aduanasService: AduanasService;
//# sourceMappingURL=AduanasService.d.ts.map