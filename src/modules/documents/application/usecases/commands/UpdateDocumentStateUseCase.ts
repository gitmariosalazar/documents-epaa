import {
  Inject,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { UpdateDocumentStateDto } from '../../dtos/documento.dto';
import { IDocumentoRepository } from '../../../domain/contracts/documento-repository.interface';
import { IHistorialDocumentoRepository } from '../../../domain/contracts/historial-documento-repository.interface';

@Injectable()
export class UpdateDocumentStateUseCase {
  constructor(
    @Inject('DocumentoRepository')
    private readonly documentoRepo: IDocumentoRepository,
    @Inject('HistorialDocumentoRepository')
    private readonly historialRepo: IHistorialDocumentoRepository,
  ) {}

  async execute(
    documentoId: string,
    dto: UpdateDocumentStateDto,
  ): Promise<void> {
    const doc = await this.documentoRepo.findById(documentoId);
    if (!doc) {
      throw new NotFoundException(
        `Documento con ID '${documentoId}' no encontrado.`,
      );
    }

    if (doc.estado === dto.estado) {
      throw new BadRequestException(
        `El documento ya se encuentra en estado '${dto.estado}'.`,
      );
    }

    // 1. Registrar Historial de Transición
    await this.historialRepo.create({
      documento_id: documentoId,
      estado_anterior: doc.estado,
      estado_nuevo: dto.estado,
      motivo: dto.motivoRechazo,
      realizado_por: dto.realizadoPor,
    });

    // 2. Actualizar Estado en la tabla principal
    await this.documentoRepo.updateEstado(
      documentoId,
      dto.estado,
      dto.motivoRechazo,
    );
  }
}
