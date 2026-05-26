import { DocumentEstado } from './documento.model';

export class HistorialDocumento {
  historial_id!: number;
  documento_id!: string; // UUID
  estado_anterior?: DocumentEstado;
  estado_nuevo!: DocumentEstado;
  motivo?: string;
  realizado_por!: string; // UUID
  created_at!: Date;

  constructor(partial: Partial<HistorialDocumento>) {
    Object.assign(this, partial);
  }
}
