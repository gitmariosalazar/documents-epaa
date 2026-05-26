import { Documento, DocumentEstado } from '../schemas/model/documento.model';

export type EntityRelationType = 'solicitud' | 'predio' | 'orden_trabajo' | 'acometida' | 'factura' | 'lectura' | 'usuarios';

export interface IDocumentoRepository {
  findById(id: string): Promise<Documento | null>;
  findByHash(hash: string): Promise<Documento | null>;
  create(doc: Partial<Documento>): Promise<Documento>;
  updateEstado(id: string, estado: DocumentEstado, motivoRechazo?: string): Promise<void>;
  softDelete(id: string): Promise<void>;
  
  // Polymorphic Associations
  associate(id: string, entityType: EntityRelationType, entityId: string | number): Promise<void>;
  dissociate(id: string, entityType: EntityRelationType): Promise<void>;
  findByEntity(entityType: EntityRelationType, entityId: string | number): Promise<Documento[]>;
}
