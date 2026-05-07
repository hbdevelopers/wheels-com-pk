// backend/src/modules/uploads/r2.service.ts
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class R2Service {
  private readonly logger = new Logger(R2Service.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(private readonly config: ConfigService) {
    this.bucket = config.get('R2_BUCKET_NAME', 'wheels-media');
    this.publicUrl = config.get('R2_PUBLIC_URL', '');

    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${config.get('R2_ACCOUNT_ID')}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.get('R2_ACCESS_KEY_ID'),
        secretAccessKey: config.get('R2_SECRET_ACCESS_KEY'),
      },
    });
  }

  async uploadImage(file: Express.Multer.File, folder = 'vehicles', options: { width?: number; quality?: number; generateThumbnail?: boolean } = {}): Promise<{ url: string; thumbnailUrl?: string; key: string }> {
    const { width = 1200, quality = 85, generateThumbnail = true } = options;

    let processedBuffer: Buffer;
    let thumbnailBuffer: Buffer | null = null;

    try {
      processedBuffer = await sharp(file.buffer).resize(width, null, { withoutEnlargement: true }).webp({ quality }).toBuffer();
      if (generateThumbnail) {
        thumbnailBuffer = await sharp(file.buffer).resize(400, 280, { fit: 'cover' }).webp({ quality: 70 }).toBuffer();
      }
    } catch (err) {
      this.logger.error('Image processing failed:', err);
      processedBuffer = file.buffer;
    }

    const key = `${folder}/${uuidv4()}.webp`;
    const thumbnailKey = `${folder}/thumbs/${uuidv4()}.webp`;

    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: processedBuffer, ContentType: 'image/webp', CacheControl: 'public, max-age=31536000' }));

    let thumbnailUrl: string | undefined;
    if (thumbnailBuffer) {
      await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: thumbnailKey, Body: thumbnailBuffer, ContentType: 'image/webp', CacheControl: 'public, max-age=31536000' }));
      thumbnailUrl = `${this.publicUrl}/${thumbnailKey}`;
    }

    return { url: `${this.publicUrl}/${key}`, thumbnailUrl, key };
  }

  async deleteFile(key: string): Promise<void> {
    try {
      await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
    } catch (err) {
      this.logger.warn(`Failed to delete R2 object ${key}:`, err);
    }
  }

  async getPresignedUploadUrl(folder: string, contentType: string, expiresIn = 3600): Promise<{ upload_url: string; key: string }> {
    const key = `${folder}/${uuidv4()}`;
    const command = new PutObjectCommand({ Bucket: this.bucket, Key: key, ContentType: contentType });
    const upload_url = await getSignedUrl(this.client, command, { expiresIn });
    return { upload_url, key };
  }
}
