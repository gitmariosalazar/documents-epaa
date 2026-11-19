import { Injectable } from '@nestjs/common';
import { IDocumentoRepository, EntityRelationType } from '../../../domain/contracts/documento-repository.interface';
import { Documento, DocumentEstado } from '../../../domain/schemas/model/documento.model';
import { DatabaseAbstract } from '../../../../../shared/connections/database/abstract/abstract.database';

@Injectable()
export class PostgresDocumentoRepository implements IDocumentoRepository {
  private readonly relationMap: Record<EntityRelationType, { table: string; column: string }> = {
    solicitud: { table: 'documents.relacion_solicitud', column: 'solicitud_id' },
    predio: { table: 'documents.relacion_predio', column: 'predio_id' },
    orden_trabajo: { table: 'documents.relacion_orden_trabajo', column: 'orden_trabajo_id' },
    acometida: { table: 'documents.relacion_acometida', column: 'acometida_id' },
    factura: { table: 'documents.relacion_factura', column: 'factura_id' },
    lectura: { table: 'documents.relacion_lectura', column: 'lectura_id' },
    usuarios: { table: 'documents.relacion_usuarios', column: 'usuario_id' },
  };

  constructor(private readonly db: DatabaseAbstract) {}

  async findById(id: string): Promise<Documento | null> {
    const sql = `
      SELECT documento_id, tipo_documento_id, nombre_original, nombre_almacenamiento, storage_provider, 
             storage_bucket, storage_path, mime_type, file_size_bytes, file_hash_sha256, estado, 
             nivel_acceso, roles_permitidos, motivo_rechazo, metadatos_extras, uploaded_by, created_at, updated_at, deleted_at
      FROM documents.documento
      WHERE documento_id = ? AND deleted_at IS NULL LIMIT 1
    `;
    const rows = await this.db.query<any>(sql, [id]);
    if (!rows.length) return null;
    return new Documento(rows[0]);
  }

  async findByHash(hash: string): Promise<Documento | null> {
    const sql = `
      SELECT documento_id, tipo_documento_id, nombre_original, nombre_almacenamiento, storage_provider, 
             storage_bucket, storage_path, mime_type, file_size_bytes, file_hash_sha256, estado, 
             nivel_acceso, roles_permitidos, motivo_rechazo, metadatos_extras, uploaded_by, created_at, updated_at, deleted_at
      FROM documents.documento
      WHERE file_hash_sha256 = ? AND deleted_at IS NULL LIMIT 1
    `;
    const rows = await this.db.query<any>(sql, [hash]);
    if (!rows.length) return null;
    return new Documento(rows[0]);
  }

  async create(doc: Partial<Documento>): Promise<Documento> {
    const sql = `
      INSERT INTO documents.documento (
        tipo_documento_id, nombre_original, nombre_almacenamiento, storage_provider, 
        storage_bucket, storage_path, mime_type, file_size_bytes, file_hash_sha256, 
        estado, nivel_acceso, roles_permitidos, metadatos_extras, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?)
      RETURNING documento_id, tipo_documento_id, nombre_original, nombre_almacenamiento, storage_provider, 
                storage_bucket, storage_path, mime_type, file_size_bytes, file_hash_sha256, estado, 
                nivel_acceso, roles_permitidos, motivo_rechazo, metadatos_extras, uploaded_by, created_at, updated_at, deleted_at
    `;
    const rows = await this.db.query<any>(sql, [
      doc.tipo_documento_id,
      doc.nombre_original,
      doc.nombre_almacenamiento,
      doc.storage_provider || 'MINIO',
      doc.storage_bucket,
      doc.storage_path,
      doc.mime_type,
      doc.file_size_bytes,
      doc.file_hash_sha256,
      doc.estado || 'CARGADO',
      doc.nivel_acceso || 'PRIVADO',
      doc.roles_permitidos || [],
      JSON.stringify(doc.metadatos_extras || {}),
      doc.uploaded_by,
    ]);
    return new Documento(rows[0]);
  }

  async updateEstado(id: string, estado: DocumentEstado, motivoRechazo?: string): Promise<void> {
    const sql = `
      UPDATE documents.documento
      SET estado = ?, motivo_rechazo = ?, updated_at = NOW()
      WHERE documento_id = ? AND deleted_at IS NULL
    `;
    await this.db.execute(sql, [estado, motivoRechazo || null, id]);
  }

  async softDelete(id: string): Promise<void> {
    const sql = `
      UPDATE documents.documento
      SET deleted_at = NOW(), updated_at = NOW()
      WHERE documento_id = ?
    `;
    await this.db.execute(sql, [id]);
  }

  async associate(id: string, entityType: EntityRelationType, entityId: string | number): Promise<void> {
    const key = (entityType ? String(entityType).toLowerCase().trim() : '') as EntityRelationType;
    const relation = this.relationMap[key] || this.relationMap[entityType];
    if (!relation) throw new Error(`Tipo de relación '${entityType}' inválido.`);

    // Eliminar relaciones previas para evitar duplicidad de llave primaria (relación 1:1)
    await this.dissociate(id, entityType);

    const sql = `
      INSERT INTO ${relation.table} (documento_id, ${relation.column})
      VALUES (?, ?)
      ON CONFLICT (documento_id) DO UPDATE SET ${relation.column} = EXCLUDED.${relation.column}
    `;
    await this.db.execute(sql, [id, entityId]);
  }

  async dissociate(id: string, entityType: EntityRelationType): Promise<void> {
    const key = (entityType ? String(entityType).toLowerCase().trim() : '') as EntityRelationType;
    const relation = this.relationMap[key] || this.relationMap[entityType];
    if (!relation) throw new Error(`Tipo de relación '${entityType}' inválido.`);

    const sql = `DELETE FROM ${relation.table} WHERE documento_id = ?`;
    await this.db.execute(sql, [id]);
  }

  async findByEntity(entityType: EntityRelationType, entityId: string | number): Promise<Documento[]> {
    const key = (entityType ? String(entityType).toLowerCase().trim() : '') as EntityRelationType;
    const relation = this.relationMap[key] || this.relationMap[entityType];
    if (!relation) return [];

    const sql = `
      SELECT d.documento_id, d.tipo_documento_id, d.nombre_original, d.nombre_almacenamiento, d.storage_provider, 
             d.storage_bucket, d.storage_path, d.mime_type, d.file_size_bytes, d.file_hash_sha256, d.estado, 
             d.nivel_acceso, d.roles_permitidos, d.motivo_rechazo, d.metadatos_extras, d.uploaded_by, d.created_at, d.updated_at, d.deleted_at
      FROM documents.documento d
      INNER JOIN ${relation.table} r ON d.documento_id = r.documento_id
      WHERE r.${relation.column} = ? AND d.deleted_at IS NULL
      ORDER BY d.created_at DESC
    `;
    const rows = await this.db.query<any>(sql, [entityId]);
    return rows.map((row) => new Documento(row));
  }
}
