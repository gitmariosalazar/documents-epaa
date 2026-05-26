export interface IStorageProvider {
  uploadFile(bucketName: string, path: string, buffer: Buffer, mimeType: string): Promise<string>;
  getDownloadUrl(bucketName: string, path: string, expiryMinutes?: number): Promise<string>;
  getUploadUrl(bucketName: string, path: string, expiryMinutes?: number): Promise<string>;
  deleteFile(bucketName: string, path: string): Promise<void>;
}
