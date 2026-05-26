export class TipoDocumento {
  tipo_documento_id!: number;
  codigo!: string;
  nombre!: string;
  extensiones_permitidas!: string[];
  tamano_maximo_mb!: number;
  activo!: boolean;
  requiere_firma!: boolean;
  descripcion?: string;
  created_at!: Date;
  updated_at!: Date;

  constructor(partial: Partial<TipoDocumento>) {
    Object.assign(this, partial);
  }
}
