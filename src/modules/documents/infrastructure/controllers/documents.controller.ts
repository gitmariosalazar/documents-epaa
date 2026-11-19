import { 
  Controller, 
  Get, 
  Post, 
  Patch, 
  Param, 
  Body, 
  Query, 
  UploadedFile, 
  UseInterceptors, 
  BadRequestException 
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateDocumentDto, AssociateDocumentDto, UpdateDocumentStateDto } from '../../application/dtos/documento.dto';
import { CreateDocumentUseCase } from '../../application/usecases/commands/CreateDocumentUseCase';
import { AssociateDocumentUseCase } from '../../application/usecases/commands/AssociateDocumentUseCase';
import { UpdateDocumentStateUseCase } from '../../application/usecases/commands/UpdateDocumentStateUseCase';
import { GetDocumentByIdUseCase } from '../../application/usecases/queries/GetDocumentByIdUseCase';
import { GetDocumentTypesUseCase } from '../../application/usecases/queries/GetDocumentTypesUseCase';
import { GetDocumentsByEntityUseCase } from '../../application/usecases/queries/GetDocumentsByEntityUseCase';
import { EntityRelationType } from '../../domain/contracts/documento-repository.interface';
import { IStorageProvider } from '../../domain/contracts/storage-provider.interface';
import { Inject } from '@nestjs/common';

@Controller('documents')
export class DocumentsController {
  constructor(
    private readonly createDocUseCase: CreateDocumentUseCase,
    private readonly associateDocUseCase: AssociateDocumentUseCase,
    private readonly updateDocStateUseCase: UpdateDocumentStateUseCase,
    private readonly getDocByIdUseCase: GetDocumentByIdUseCase,
    private readonly getDocTypesUseCase: GetDocumentTypesUseCase,
    private readonly getDocsByEntityUseCase: GetDocumentsByEntityUseCase,
    @Inject('StorageProvider')
    private readonly storageProvider: IStorageProvider,
  ) {}

  @Get('types')
  async getTypes() {
    return this.getDocTypesUseCase.execute();
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDirect(
    @Body() body: any,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('Debe proporcionar un archivo en el campo "file".');
    }

    const safeParseArray = (val: any): string[] => {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') {
        try {
          const parsed = JSON.parse(val);
          return Array.isArray(parsed) ? parsed : [String(parsed)];
        } catch {
          // Si no es JSON válido (ej: "ADMIN"), lo tratamos como string simple en array
          return val.split(',').map((item: string) => item.trim()).filter(Boolean);
        }
      }
      return [String(val)];
    };

    const safeParseObject = (val: any): Record<string, any> => {
      if (!val) return {};
      if (typeof val === 'object') return val;
      if (typeof val === 'string') {
        try {
          return JSON.parse(val);
        } catch {
          return { observacion: val };
        }
      }
      return {};
    };

    const dto = new CreateDocumentDto();
    dto.codigoTipoDocumento = body.codigoTipoDocumento;
    dto.nombreOriginal = file.originalname;
    dto.fileSizeBytes = file.size;
    dto.fileHashSha256 = body.fileHashSha256 || crypto.randomUUID(); // Fallback temporal si no envían hash
    dto.nivelAcceso = body.nivelAcceso || 'PRIVADO';
    dto.rolesPermitidos = safeParseArray(body.rolesPermitidos);
    dto.metadatosExtras = safeParseObject(body.metadatosExtras);
    dto.uploadedBy = body.uploadedBy;
    dto.entityType = body.entityType
      ? (String(body.entityType).toLowerCase().trim() as any)
      : undefined;
    dto.entityId = body.entityId;

    return this.createDocUseCase.execute(dto, file.buffer, file.mimetype);
  }

  @Post('presigned-url')
  async generatePresignedUrl(@Body() dto: CreateDocumentDto) {
    if (!dto.codigoTipoDocumento || !dto.nombreOriginal || !dto.fileSizeBytes || !dto.fileHashSha256) {
      throw new BadRequestException('Faltan campos obligatorios para generar la URL pre-firmada.');
    }
    return this.createDocUseCase.execute(dto);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.getDocByIdUseCase.execute(id);
  }

  @Patch(':id/state')
  async updateState(
    @Param('id') id: string,
    @Body() dto: UpdateDocumentStateDto,
  ) {
    if (!dto.estado || !dto.realizadoPor) {
      throw new BadRequestException('Faltan campos obligatorios: "estado" y "realizadoPor".');
    }
    await this.updateDocStateUseCase.execute(id, dto);
    return { success: true, message: `Estado del documento actualizado a ${dto.estado}` };
  }

  @Post(':id/associate')
  async associate(
    @Param('id') id: string,
    @Body() dto: AssociateDocumentDto,
  ) {
    if (!dto.entityType || !dto.entityId) {
      throw new BadRequestException('Faltan campos obligatorios: "entityType" y "entityId".');
    }
    await this.associateDocUseCase.execute(id, dto.entityType, dto.entityId);
    return { success: true, message: `Documento asociado a ${dto.entityType} con ID ${dto.entityId}` };
  }

  @Get('entity/:type/:id')
  async getByEntity(
    @Param('type') type: EntityRelationType,
    @Param('id') id: string,
  ) {
    return this.getDocsByEntityUseCase.execute(type, id);
  }

  // Helper local para simular la subida física del archivo por Presigned URL
  @Post('local-upload')
  @UseInterceptors(FileInterceptor('file'))
  async handleLocalUpload(
    @Query('bucket') bucket: string,
    @Query('path') filePath: string,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('Debe proporcionar un archivo en el campo "file".');
    }
    await this.storageProvider.uploadFile(bucket, filePath, file.buffer, file.mimetype);
    return { success: true, message: 'Archivo subido físicamente al storage simulado con éxito.' };
  }
}
