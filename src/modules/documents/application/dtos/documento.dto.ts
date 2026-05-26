import { DocumentEstado, DocumentAcceso } from '../../domain/schemas/model/documento.model';
import { EntityRelationType } from '../../domain/contracts/documento-repository.interface';

export class CreateDocumentDto {
  codigoTipoDocumento!: string;
  nombreOriginal!: string;
  fileSizeBytes!: number;
  fileHashSha256!: string;
  nivelAcceso?: DocumentAcceso;
  rolesPermitidos?: string[];
  metadatosExtras?: Record<string, any>;
  uploadedBy?: string; // UUID
  entityType?: EntityRelationType;
  entityId?: string | number;
}

export class AssociateDocumentDto {
  entityType!: EntityRelationType;
  entityId!: string | number;
}

export class UpdateDocumentStateDto {
  estado!: DocumentEstado;
  motivoRechazo?: string;
  realizadoPor!: string; // UUID of auditor/user
}

export class DocumentResponseDto {
  documento_id!: string;
  tipo_documento_id!: number;
  codigo_tipo!: string;
  nombre_original!: string;
  storage_provider!: string;
  storage_bucket!: string;
  storage_path!: string;
  mime_type!: string;
  file_size_bytes!: number;
  estado!: DocumentEstado;
  nivel_acceso!: DocumentAcceso;
  roles_permitidos!: string[];
  motivo_rechazo?: string;
  metadatos_extras!: Record<string, any>;
  uploaded_by?: string;
  created_at!: Date;
  downloadUrl?: string;
}
