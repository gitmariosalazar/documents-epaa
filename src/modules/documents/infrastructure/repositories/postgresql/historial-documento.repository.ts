import { Injectable } from '@nestjs/common';
import { IHistorialDocumentoRepository } from '../../../domain/contracts/historial-documento-repository.interface';
import { HistorialDocumento } from '../../../domain/schemas/model/historial-documento.model';
import { DatabaseAbstract } from '../../../../../shared/connections/database/abstract/abstract.database';

@Injectable()
export class PostgresHistorialDocumentoRepository implements IHistorialDocumentoRepository {
  constructor(private readonly db: DatabaseAbstract) {}

  async findByDocumentoId(documentoId: string): Promise<HistorialDocumento[]> {
    const sql = `
      SELECT historial_id, documento_id, estado_anterior, estado_nuevo, motivo, realizado_por, created_at
      FROM documents.historial_documento
      WHERE documento_id = ?
      ORDER BY created_at DESC
    `;
    const rows = await this.db.query<any>(sql, [documentoId]);
    return rows.map((row) => new HistorialDocumento(row));
  }

  async create(log: Partial<HistorialDocumento>): Promise<HistorialDocumento> {
    const sql = `
      INSERT INTO documents.historial_documento (documento_id, estado_anterior, estado_nuevo, motivo, realizado_por)
      VALUES (?, ?, ?, ?, ?)
      RETURNING historial_id, documento_id, estado_anterior, estado_nuevo, motivo, realizado_por, created_at
    `;
    const rows = await this.db.query<any>(sql, [
      log.documento_id,
      log.estado_anterior || null,
      log.estado_nuevo,
      log.motivo || null,
      log.realizado_por,
    ]);
    return new HistorialDocumento(rows[0]);
  }
}
