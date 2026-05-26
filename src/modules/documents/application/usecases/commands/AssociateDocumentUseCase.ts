import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EntityRelationType,
  IDocumentoRepository,
} from '../../../domain/contracts/documento-repository.interface';

@Injectable()
export class AssociateDocumentUseCase {
  constructor(
    @Inject('DocumentoRepository')
    private readonly documentoRepo: IDocumentoRepository,
  ) {}

  async execute(
    documentoId: string,
    entityType: EntityRelationType,
    entityId: string | number,
  ): Promise<void> {
    const doc = await this.documentoRepo.findById(documentoId);
    if (!doc) {
      throw new NotFoundException(
        `Documento con ID '${documentoId}' no encontrado.`,
      );
    }

    await this.documentoRepo.associate(documentoId, entityType, entityId);
  }
}
