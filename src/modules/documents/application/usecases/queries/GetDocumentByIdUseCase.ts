import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DocumentResponseDto } from '../../dtos/documento.dto';
import { IDocumentoRepository } from '../../../domain/contracts/documento-repository.interface';
import { ITipoDocumentoRepository } from '../../../domain/contracts/tipo-documento-repository.interface';
import { IStorageProvider } from '../../../domain/contracts/storage-provider.interface';

@Injectable()
export class GetDocumentByIdUseCase {
  constructor(
    @Inject('DocumentoRepository')
    private readonly documentoRepo: IDocumentoRepository,
    @Inject('TipoDocumentoRepository')
    private readonly tipoDocumentoRepo: ITipoDocumentoRepository,
    @Inject('StorageProvider')
    private readonly storageProvider: IStorageProvider,
  ) {}

  async execute(documentoId: string): Promise<DocumentResponseDto> {
    const doc = await this.documentoRepo.findById(documentoId);
    if (!doc) {
      throw new NotFoundException(
        `Documento con ID '${documentoId}' no encontrado.`,
      );
    }

    const tipo = await this.tipoDocumentoRepo.findById(doc.tipo_documento_id);

    // Generar URL de descarga segura válida por 15 minutos
    const downloadUrl = await this.storageProvider.getDownloadUrl(
      doc.storage_bucket,
      doc.storage_path,
      15,
    );

    return {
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
    };
  }
}
