import { TipoDocumento } from '../schemas/model/tipo-documento.model';

export interface ITipoDocumentoRepository {
  findById(id: number): Promise<TipoDocumento | null>;
  findByCodigo(codigo: string): Promise<TipoDocumento | null>;
  findAllActive(): Promise<TipoDocumento[]>;
  create(tipo: Partial<TipoDocumento>): Promise<TipoDocumento>;
}
