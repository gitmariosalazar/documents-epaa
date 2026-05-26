import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateDocumentDto,
  AssociateDocumentDto,
  UpdateDocumentStateDto,
} from '../../application/dtos/documento.dto';
import { CreateDocumentUseCase } from '../../application/usecases/commands/CreateDocumentUseCase';
import { AssociateDocumentUseCase } from '../../application/usecases/commands/AssociateDocumentUseCase';
import { UpdateDocumentStateUseCase } from '../../application/usecases/commands/UpdateDocumentStateUseCase';
import { GetDocumentByIdUseCase } from '../../application/usecases/queries/GetDocumentByIdUseCase';
import { GetDocumentTypesUseCase } from '../../application/usecases/queries/GetDocumentTypesUseCase';
import { GetDocumentsByEntityUseCase } from '../../application/usecases/queries/GetDocumentsByEntityUseCase';
import { EntityRelationType } from '../../domain/contracts/documento-repository.interface';

@Controller()
export class DocumentsKafkaController {
  constructor(
    private readonly createDocUseCase: CreateDocumentUseCase,
    private readonly associateDocUseCase: AssociateDocumentUseCase,
    private readonly updateDocStateUseCase: UpdateDocumentStateUseCase,
    private readonly getDocByIdUseCase: GetDocumentByIdUseCase,
    private readonly getDocTypesUseCase: GetDocumentTypesUseCase,
    private readonly getDocsByEntityUseCase: GetDocumentsByEntityUseCase,
  ) {}

  @MessagePattern('documents.get-types')
  async getTypes() {
    return this.getDocTypesUseCase.execute();
  }

  @MessagePattern('documents.create-metadata')
  async createMetadata(@Payload() dto: CreateDocumentDto) {
    return this.createDocUseCase.execute(dto);
  }

  @MessagePattern('documents.get-by-id')
  async getById(@Payload() id: string) {
    return this.getDocByIdUseCase.execute(id);
  }

  @MessagePattern('documents.update-state')
  async updateState(
    @Payload() data: { id: string; dto: UpdateDocumentStateDto },
  ) {
    await this.updateDocStateUseCase.execute(data.id, data.dto);
    return { success: true };
  }

  @MessagePattern('documents.associate')
  async associate(@Payload() data: { id: string; dto: AssociateDocumentDto }) {
    await this.associateDocUseCase.execute(
      data.id,
      data.dto.entityType,
      data.dto.entityId,
    );
    return { success: true };
  }

  @MessagePattern('documents.get-by-entity')
  async getByEntity(@Payload() data: { type: EntityRelationType; id: string }) {
    return this.getDocsByEntityUseCase.execute(data.type, data.id);
  }
}
