import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { config } from '../../config';

export interface PresignedUploadResult {
  uploadUrl: string;
  storagePath: string;
  fields: Record<string, string>;
  expiresInSeconds: number;
}

export class StorageDriver {
  private localRoot: string;

  constructor() {
    this.localRoot = path.resolve(config.storage.localRoot);
    if (!fs.existsSync(this.localRoot)) {
      fs.mkdirSync(this.localRoot, { recursive: true });
    }
  }

  /**
   * Generates a presigned upload URL or storage path for client uploads
   */
  async createPresignedUpload(filename: string, contentType: string): Promise<PresignedUploadResult> {
    const fileId = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(filename);
    const relativePath = `raw/${fileId}${ext}`;
    const fullPath = path.join(this.localRoot, relativePath);

    // Ensure raw subfolder exists
    const rawDir = path.dirname(fullPath);
    if (!fs.existsSync(rawDir)) {
      fs.mkdirSync(rawDir, { recursive: true });
    }

    return {
      uploadUrl: `${config.storage.publicUrl}/upload/${fileId}`,
      storagePath: fullPath,
      fields: {
        fileId,
        contentType,
        filename
      },
      expiresInSeconds: 900 // 15 minutes
    };
  }

  async fileExists(storagePath: string): Promise<boolean> {
    return fs.existsSync(storagePath);
  }

  async getFileSize(storagePath: string): Promise<number> {
    if (!fs.existsSync(storagePath)) return 0;
    const stat = fs.statSync(storagePath);
    return stat.size;
  }
}

export const storageDriver = new StorageDriver();
