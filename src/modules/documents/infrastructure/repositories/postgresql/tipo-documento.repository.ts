import { Injectable } from '@nestjs/common';
import { ITipoDocumentoRepository } from '../../../domain/contracts/tipo-documento-repository.interface';
import { TipoDocumento } from '../../../domain/schemas/model/tipo-documento.model';
import { DatabaseAbstract } from '../../../../../shared/connections/database/abstract/abstract.database';

@Injectable()
export class PostgresTipoDocumentoRepository implements ITipoDocumentoRepository {
  constructor(private readonly db: DatabaseAbstract) {}

  async findById(id: number): Promise<TipoDocumento | null> {
    const sql = `
      SELECT tipo_documento_id, codigo, nombre, extensiones_permitidas, tamano_maximo_mb, activo, requiere_firma, descripcion, created_at, updated_at
      FROM documents.tipo_documento
      WHERE tipo_documento_id = ? LIMIT 1
    `;
    const rows = await this.db.query<any>(sql, [id]);
    if (!rows.length) return null;
    return new TipoDocumento(rows[0]);
  }

  async findByCodigo(codigo: string): Promise<TipoDocumento | null> {
    const sql = `
      SELECT tipo_documento_id, codigo, nombre, extensiones_permitidas, tamano_maximo_mb, activo, requiere_firma, descripcion, created_at, updated_at
      FROM documents.tipo_documento
      WHERE codigo = ? LIMIT 1
    `;
    const rows = await this.db.query<any>(sql, [codigo]);
    if (!rows.length) return null;
    return new TipoDocumento(rows[0]);
  }

  async findAllActive(): Promise<TipoDocumento[]> {
    const sql = `
      SELECT tipo_documento_id, codigo, nombre, extensiones_permitidas, tamano_maximo_mb, activo, requiere_firma, descripcion, created_at, updated_at
      FROM documents.tipo_documento
      WHERE activo = TRUE
      ORDER BY nombre ASC
    `;
    const rows = await this.db.query<any>(sql);
    return rows.map((row) => new TipoDocumento(row));
  }

  async create(tipo: Partial<TipoDocumento>): Promise<TipoDocumento> {
    const sql = `
      INSERT INTO documents.tipo_documento (codigo, nombre, extensiones_permitidas, tamano_maximo_mb, activo, requiere_firma, descripcion)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      RETURNING tipo_documento_id, codigo, nombre, extensiones_permitidas, tamano_maximo_mb, activo, requiere_firma, descripcion, created_at, updated_at
    `;
    const rows = await this.db.query<any>(sql, [
      tipo.codigo,
      tipo.nombre,
      tipo.extensiones_permitidas,
      tipo.tamano_maximo_mb,
      tipo.activo ?? true,
      tipo.requiere_firma ?? false,
      tipo.descripcion,
    ]);
    return new TipoDocumento(rows[0]);
  }
}
