export type DocumentEstado = 'CARGADO' | 'EN_VALIDACION' | 'APROBADO' | 'RECHAZADO' | 'EXPIRADO';
export type DocumentAcceso = 'PUBLICO' | 'PRIVADO' | 'RESTRINGIDO_ROL';

export class Documento {
  documento_id!: string; // UUID
  tipo_documento_id!: number;
  nombre_original!: string;
  nombre_almacenamiento!: string;
  storage_provider!: string;
  storage_bucket!: string;
  storage_path!: string;
  mime_type!: string;
  file_size_bytes!: number;
  file_hash_sha256!: string;
  estado!: DocumentEstado;
  nivel_acceso!: DocumentAcceso;
  roles_permitidos!: string[];
  motivo_rechazo?: string;
  metadatos_extras!: Record<string, any>;
  uploaded_by?: string; // UUID
  created_at!: Date;
  updated_at!: Date;
  deleted_at?: Date;

  constructor(partial: Partial<Documento>) {
    Object.assign(this, partial);
    if (!this.metadatos_extras) {
      this.metadatos_extras = {};
    }
  }
}
