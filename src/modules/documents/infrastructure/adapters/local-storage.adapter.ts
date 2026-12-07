import { Injectable, Logger } from '@nestjs/common';
import { IStorageProvider } from '../../domain/contracts/storage-provider.interface';
import * as fs from 'fs';
import * as path from 'path';
import { environments } from '../../../../settings/environments/environments';

@Injectable()
export class LocalStorageAdapter implements IStorageProvider {
  private readonly logger = new Logger(LocalStorageAdapter.name);
  private readonly baseUploadDir: string;
  private readonly serverUrl: string;

  constructor() {
    // Cargar la ruta de almacenamiento desde la variable de entorno FILE_STORAGE_PATH
    this.baseUploadDir = path.isAbsolute(environments.FILE_STORAGE_PATH)
      ? environments.FILE_STORAGE_PATH
      : path.resolve(process.cwd(), environments.FILE_STORAGE_PATH);

    const port = environments.NODE_ENV === 'production' ? 3019 : 4019;
    this.serverUrl = `http://localhost:${port}`;

    // Asegurarse de que el directorio base de subidas exista sin tumbar el arranque por permisos
    try {
      if (!fs.existsSync(this.baseUploadDir)) {
        fs.mkdirSync(this.baseUploadDir, { recursive: true });
      }
    } catch (error) {
      this.logger.warn(
        `No se pudo inicializar el directorio base ${this.baseUploadDir}: ${(error as Error).message}`,
      );
    }
  }

  async uploadFile(
    bucketName: string,
    filePath: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<string> {
    const fullPath = path.join(this.baseUploadDir, bucketName, filePath);
    const dir = path.dirname(fullPath);

    try {
      await fs.promises.mkdir(dir, { recursive: true });
      await fs.promises.writeFile(fullPath, buffer);
      return `${bucketName}/${filePath}`;
    } catch (error) {
      const fsError = error as NodeJS.ErrnoException;
      if (fsError.code === 'EACCES') {
        this.logger.error(
          `Sin permisos de escritura en "${dir}" (UID=${process.getuid?.() ?? 'unknown'}). Ejecute chown -R 1000:1000 sobre el volumen de almacenamiento.`,
        );
      }
      throw error;
    }
  }

  async getDownloadUrl(
    _bucketName: string,
    filePath: string,
    _expiryMinutes?: number,
  ): Promise<string> {
    // Ruta autenticada servida por client-gateway para rutas con subcarpetas
    return `/files/documents/preview?path=${encodeURIComponent(filePath)}`;
  }

  async getUploadUrl(
    bucketName: string,
    filePath: string,
    expiryMinutes?: number,
  ): Promise<string> {
    // Para simular pre-signed URLs de subida localmente, retornamos un endpoint HTTP de nuestra propia API
    return `${this.serverUrl}/api/documents/local-upload?bucket=${bucketName}&path=${filePath}`;
  }

  async deleteFile(bucketName: string, filePath: string): Promise<void> {
    const fullPath = path.join(this.baseUploadDir, bucketName, filePath);
    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
    }
  }
}
