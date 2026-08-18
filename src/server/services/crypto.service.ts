import crypto from 'crypto';
import fs from 'fs';
import { CONFIG } from '../config.js';

export interface EncryptedPayload {
  encryptedFilePath: string;
  iv: string; // Hex
  authTag: string; // Hex
  fileSizeBytes: number;
}

export class CryptoService {
  private static getKey(): Buffer {
    // Ensure key is 32 bytes (256 bits)
    return crypto.createHash('sha256').update(CONFIG.AES_SECRET_KEY).digest();
  }

  /**
   * Encrypts a buffer and saves it to the secure temp directory.
   */
  public static async encryptAndStore(fileBuffer: Buffer, originalExt: string): Promise<EncryptedPayload> {
    const key = this.getKey();
    const iv = crypto.randomBytes(16); // 128-bit IV
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

    const encrypted = Buffer.concat([cipher.update(fileBuffer), cipher.final()]);
    const authTag = cipher.getAuthTag();

    const tempFileName = `enc_${Date.now()}_${crypto.randomBytes(8).toString('hex')}.vault`;
    const encryptedFilePath = `${CONFIG.TEMP_STORAGE_DIR}/${tempFileName}`;

    await fs.promises.writeFile(encryptedFilePath, encrypted, { mode: 0o600 });

    return {
      encryptedFilePath,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
      fileSizeBytes: fileBuffer.length,
    };
  }

  /**
   * Decrypts an encrypted file strictly into memory (never saved in decrypted form on disk).
   */
  public static async decryptToMemory(
    encryptedFilePath: string,
    ivHex: string,
    authTagHex: string
  ): Promise<Buffer> {
    if (!fs.existsSync(encryptedFilePath)) {
      throw new Error('Encrypted file not found or already securely shredded.');
    }

    const encryptedData = await fs.promises.readFile(encryptedFilePath);
    const key = this.getKey();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([decipher.update(encryptedData), decipher.final()]);
    return decrypted;
  }
}
