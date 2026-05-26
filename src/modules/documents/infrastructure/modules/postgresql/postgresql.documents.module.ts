import { Module } from '@nestjs/common';
import { DocumentsController } from '../../controllers/documents.controller';
import { DocumentsKafkaController } from '../../controllers/documents-kafka.controller';

// Repositories
import { PostgresDocumentoRepository } from '../../repositories/postgresql/documento.repository';
import { PostgresTipoDocumentoRepository } from '../../repositories/postgresql/tipo-documento.repository';
import { PostgresHistorialDocumentoRepository } from '../../repositories/postgresql/historial-documento.repository';

// Note: Ensure correct file path. We will register them.
import { LocalStorageAdapter } from '../../adapters/local-storage.adapter';

// Use Cases
import { CreateDocumentUseCase } from '../../../application/usecases/commands/CreateDocumentUseCase';
import { AssociateDocumentUseCase } from '../../../application/usecases/commands/AssociateDocumentUseCase';
import { UpdateDocumentStateUseCase } from '../../../application/usecases/commands/UpdateDocumentStateUseCase';
import { GetDocumentByIdUseCase } from '../../../application/usecases/queries/GetDocumentByIdUseCase';
import { GetDocumentTypesUseCase } from '../../../application/usecases/queries/GetDocumentTypesUseCase';
import { GetDocumentsByEntityUseCase } from '../../../application/usecases/queries/GetDocumentsByEntityUseCase';

@Module({
  controllers: [
    DocumentsController,
    DocumentsKafkaController,
  ],
  providers: [
    // Use Cases
    CreateDocumentUseCase,
    AssociateDocumentUseCase,
    UpdateDocumentStateUseCase,
    GetDocumentByIdUseCase,
    GetDocumentTypesUseCase,
    GetDocumentsByEntityUseCase,

    // Repository Bindings
    {
      provide: 'DocumentoRepository',
      useClass: PostgresDocumentoRepository,
    },
    {
      provide: 'TipoDocumentoRepository',
      useClass: PostgresTipoDocumentoRepository,
    },
    {
      provide: 'HistorialDocumentoRepository',
      useClass: PostgresHistorialDocumentoRepository,
    },
    {
      provide: 'StorageProvider',
      useClass: LocalStorageAdapter,
    },
  ],
  exports: [
    CreateDocumentUseCase,
    AssociateDocumentUseCase,
    UpdateDocumentStateUseCase,
    GetDocumentByIdUseCase,
    GetDocumentTypesUseCase,
    GetDocumentsByEntityUseCase,
  ],
})
export class PostgresqlDocumentsModule {}
