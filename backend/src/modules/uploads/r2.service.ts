// backend/src/modules/uploads/r2.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class R2Service {
  private readonly logger = new Logger(R2Service.name);
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(private readonly config: ConfigService) {
    this.bucket = config.get('R2_BUCKET_NAME', 'wheels-media');
    this.publicUrl = config.get('R2_PUBLIC_URL', 'https://cdn.wheels.com.pk');

    this.s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${config.get('R2_ACCOUNT_ID')}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.get('R2_ACCESS_KEY_ID'),
        secretAccessKey: config.get('R2_SECRET_ACCESS_KEY'),
      },
    });
  }

  async uploadImage(
    buffer: Buffer,
    folder: string,
    filename?: string,
  ): Promise<{ url: string; thumbnailUrl: string; key: string }> {
    const key = `${folder}/${filename || uuidv4()}`;
    const thumbnailKey = `${folder}/thumb_${filename || uuidv4()}`;

    // Process main image (max 1200px wide, WebP)
    const mainBuffer = await sharp(buffer)
      .resize(1200, 900, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();

    // Process thumbnail (400px wide)
    const thumbBuffer = await sharp(buffer)
      .resize(400, 300, { fit: 'cover' })
      .webp({ quality: 70 })
      .toBuffer();

    await Promise.all([
      this.s3.send(new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: mainBuffer,
        ContentType: 'image/webp',
        CacheControl: 'public, max-age=31536000',
      })),
      this.s3.send(new PutObjectCommand({
        Bucket: this.bucket,
        Key: thumbnailKey,
        Body: thumbBuffer,
        ContentType: 'image/webp',
        CacheControl: 'public, max-age=31536000',
      })),
    ]);

    return {
      url: `${this.publicUrl}/${key}`,
      thumbnailUrl: `${this.publicUrl}/${thumbnailKey}`,
      key,
    };
  }

  async deleteImage(key: string): Promise<void> {
    await this.s3.send(new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    }));
  }

  async getPresignedUploadUrl(key: string, contentType: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });
    return getSignedUrl(this.s3, command, { expiresIn: 3600 });
  }
}
