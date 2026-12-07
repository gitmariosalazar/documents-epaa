import { Inject, Injectable } from '@nestjs/common';
import { DocumentResponseDto } from '../../dtos/documento.dto';
import {
  EntityRelationType,
  IDocumentoRepository,
} from '../../../domain/contracts/documento-repository.interface';
import { ITipoDocumentoRepository } from '../../../domain/contracts/tipo-documento-repository.interface';

@Injectable()
export class GetDocumentsByEntityUseCase {
  constructor(
    @Inject('DocumentoRepository')
    private readonly documentoRepo: IDocumentoRepository,
    @Inject('TipoDocumentoRepository')
    private readonly tipoDocumentoRepo: ITipoDocumentoRepository,
  ) {}

  async execute(
    entityType: EntityRelationType,
    entityId: string | number,
  ): Promise<DocumentResponseDto[]> {
    const docs = await this.documentoRepo.findByEntity(entityType, entityId);
    const response: DocumentResponseDto[] = [];

    for (const doc of docs) {
      const tipo = await this.tipoDocumentoRepo.findById(doc.tipo_documento_id);

      // Ruta autenticada expuesta por client-gateway (evita exponer rutas estáticas sin JWT)
      const downloadUrl = `/Documents/${doc.documento_id}/preview`;

      response.push({
        documento_id: doc.documento_id,
        tipo_documento_id: doc.tipo_documento_id,
        codigo_tipo: tipo?.codigo || 'UNKNOWN',
        nombre_original: doc.nombre_original,
        storage_provider: doc.storage_provider,
        storage_bucket: doc.storage_bucket,
        storage_path: doc.storage_path,
        mime_type: doc.mime_type,
        file_size_bytes: Number(doc.file_size_bytes),
        estado: doc.estado,
        nivel_acceso: doc.nivel_acceso,
        roles_permitidos: doc.roles_permitidos,
        motivo_rechazo: doc.motivo_rechazo,
        metadatos_extras: doc.metadatos_extras,
        uploaded_by: doc.uploaded_by,
        created_at: doc.created_at,
        downloadUrl: downloadUrl,
      });
    }

    return response;
  }
}
