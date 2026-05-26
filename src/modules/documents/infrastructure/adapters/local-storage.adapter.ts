import { Injectable } from '@nestjs/common';
import { IStorageProvider } from '../../domain/contracts/storage-provider.interface';
import * as fs from 'fs';
import * as path from 'path';
import { environments } from '../../../../settings/environments/environments';

@Injectable()
export class LocalStorageAdapter implements IStorageProvider {
  private readonly baseUploadDir: string;
  private readonly serverUrl: string;

  constructor() {
    // Cargar la ruta de almacenamiento desde la variable de entorno FILE_STORAGE_PATH
    this.baseUploadDir = path.isAbsolute(environments.FILE_STORAGE_PATH)
      ? environments.FILE_STORAGE_PATH
      : path.resolve(process.cwd(), environments.FILE_STORAGE_PATH);
      
    const port = environments.NODE_ENV === 'production' ? 3007 : 4007;
    this.serverUrl = `http://localhost:${port}`;

    // Asegurarse de que el directorio base de subidas exista
    if (!fs.existsSync(this.baseUploadDir)) {
      fs.mkdirSync(this.baseUploadDir, { recursive: true });
    }
  }

  async uploadFile(bucketName: string, filePath: string, buffer: Buffer, mimeType: string): Promise<string> {
    const fullPath = path.join(this.baseUploadDir, bucketName, filePath);
    const dir = path.dirname(fullPath);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    await fs.promises.writeFile(fullPath, buffer);
    return `${bucketName}/${filePath}`;
  }

  async getDownloadUrl(bucketName: string, filePath: string, expiryMinutes?: number): Promise<string> {
    // En almacenamiento local, simplemente retornamos la URL HTTP expuesta por NestJS static assets
    return `${this.serverUrl}/uploads/${bucketName}/${filePath}`;
  }

  async getUploadUrl(bucketName: string, filePath: string, expiryMinutes?: number): Promise<string> {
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
