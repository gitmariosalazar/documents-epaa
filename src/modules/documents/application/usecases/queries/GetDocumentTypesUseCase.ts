import { Inject, Injectable } from '@nestjs/common';
import { ITipoDocumentoRepository } from '../../../domain/contracts/tipo-documento-repository.interface';
import { TipoDocumento } from '../../../domain/schemas/model/tipo-documento.model';

@Injectable()
export class GetDocumentTypesUseCase {
  constructor(
    @Inject('TipoDocumentoRepository')
    private readonly tipoDocumentoRepo: ITipoDocumentoRepository,
  ) {}

  async execute(): Promise<TipoDocumento[]> {
    return this.tipoDocumentoRepo.findAllActive();
  }
}
