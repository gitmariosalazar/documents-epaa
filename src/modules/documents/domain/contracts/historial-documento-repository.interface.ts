import { HistorialDocumento } from '../schemas/model/historial-documento.model';

export interface IHistorialDocumentoRepository {
  findByDocumentoId(documentoId: string): Promise<HistorialDocumento[]>;
  create(log: Partial<HistorialDocumento>): Promise<HistorialDocumento>;
}
