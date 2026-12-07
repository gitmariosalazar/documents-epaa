import {
  Inject,
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CreateDocumentDto } from '../../dtos/documento.dto';
import { IDocumentoRepository } from '../../../domain/contracts/documento-repository.interface';
import { ITipoDocumentoRepository } from '../../../domain/contracts/tipo-documento-repository.interface';
import { IStorageProvider } from '../../../domain/contracts/storage-provider.interface';
import { Documento } from '../../../domain/schemas/model/documento.model';

@Injectable()
export class CreateDocumentUseCase {
  constructor(
    @Inject('DocumentoRepository')
    private readonly documentoRepo: IDocumentoRepository,
    @Inject('TipoDocumentoRepository')
    private readonly tipoDocumentoRepo: ITipoDocumentoRepository,
    @Inject('StorageProvider')
    private readonly storageProvider: IStorageProvider,
  ) {}

  async execute(
    dto: CreateDocumentDto,
    fileBuffer?: Buffer,
    mimeType?: string,
  ): Promise<{ documento: Documento; uploadUrl?: string }> {
    // 1. Validar Tipo de Documento
    const tipo = await this.tipoDocumentoRepo.findByCodigo(
      dto.codigoTipoDocumento,
    );
    if (!tipo) {
      throw new NotFoundException(
        `Tipo de documento '${dto.codigoTipoDocumento}' no encontrado.`,
      );
    }
    if (!tipo.activo) {
      throw new BadRequestException(
        `El tipo de documento '${dto.codigoTipoDocumento}' está inactivo.`,
      );
    }

    // 2. Validar Extensión del Archivo
    const fileExt = dto.nombreOriginal.split('.').pop()?.toLowerCase();
    if (!fileExt || !tipo.extensiones_permitidas.includes(fileExt)) {
      throw new BadRequestException(
        `Extensión de archivo '.${fileExt}' no permitida. Permitidos: [${tipo.extensiones_permitidas.join(', ')}]`,
      );
    }

    // 3. Validar Tamaño Máximo
    const fileSizeMb = dto.fileSizeBytes / (1024 * 1024);
    if (fileSizeMb > Number(tipo.tamano_maximo_mb)) {
      throw new BadRequestException(
        `El tamaño del archivo (${fileSizeMb.toFixed(2)} MB) supera el máximo permitido de ${tipo.tamano_maximo_mb} MB.`,
      );
    }

    // 4. Preparar Nombres de Almacenamiento
    const safeBaseName = dto.nombreOriginal
      .replace(/\.[^/.]+$/, '') // quitar extensión original
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60);

    const entityParts = [dto.entityType, dto.entityId]
      .filter((v): v is string => Boolean(v && String(v).trim()))
      .map((v) => String(v).replace(/[^a-zA-Z0-9_-]/g, '_'));

    const suffix = [safeBaseName, ...entityParts].filter(Boolean).join('_');
    const uuidName = suffix
      ? `${crypto.randomUUID()}_${suffix}.${fileExt}`
      : `${crypto.randomUUID()}.${fileExt}`;

    const datePrefix = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const storagePath = `documents/${dto.codigoTipoDocumento}/${datePrefix}/${uuidName}`;
    const bucketName = 'sigepaa-documents';

    // 5. Crear el Registro de Metadatos
    const doc = new Documento({
      tipo_documento_id: tipo.tipo_documento_id,
      nombre_original: dto.nombreOriginal,
      nombre_almacenamiento: uuidName,
      storage_provider: 'MINIO',
      storage_bucket: bucketName,
      storage_path: storagePath,
      mime_type: mimeType || this.getMimeTypeByExt(fileExt),
      file_size_bytes: dto.fileSizeBytes,
      file_hash_sha256: dto.fileHashSha256,
      estado: 'CARGADO',
      nivel_acceso: dto.nivelAcceso || 'PRIVADO',
      roles_permitidos: dto.rolesPermitidos || [],
      metadatos_extras: dto.metadatosExtras || {},
      uploaded_by: dto.uploadedBy,
    });

    let savedDoc: Documento;
    let uploadUrl: string | undefined;

    // 6. Almacenamiento Físico
    if (fileBuffer) {
      // Subida directa por buffer
      await this.storageProvider.uploadFile(
        bucketName,
        storagePath,
        fileBuffer,
        doc.mime_type,
      );
      savedDoc = await this.documentoRepo.create(doc);
    } else {
      // Generar URL pre-firmada para subida directa desde el cliente
      uploadUrl = await this.storageProvider.getUploadUrl(
        bucketName,
        storagePath,
        10,
      );
      savedDoc = await this.documentoRepo.create(doc);
    }

    // 7. Asociar con la entidad si se especifica
    if (dto.entityType && dto.entityId) {
      await this.documentoRepo.associate(
        savedDoc.documento_id,
        dto.entityType,
        dto.entityId,
      );
    }

    return { documento: savedDoc, uploadUrl };
  }

  private getMimeTypeByExt(ext: string): string {
    const mimes: Record<string, string> = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
    };
    return mimes[ext] || 'application/octet-stream';
  }
}
