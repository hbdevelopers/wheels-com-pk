// backend/src/modules/uploads/uploads.service.ts
import { Injectable, ForbiddenException, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { R2Service } from './r2.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  constructor(
    private readonly r2: R2Service,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async uploadVehicleImages(
    vehicleId: string,
    userId: string,
    files: Express.Multer.File[],
  ): Promise<{ uploaded: number; images: any[] }> {
    // Verify ownership
    const [vehicle] = await this.dataSource.query(
      'SELECT seller_id FROM vehicles WHERE id = $1',
      [vehicleId],
    );

    if (!vehicle || vehicle.seller_id !== userId) {
      throw new ForbiddenException('Not your listing');
    }

    const uploaded = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const filename = `${uuidv4()}.webp`;

      const { url, thumbnailUrl, key } = await this.r2.uploadImage(
        file.buffer,
        `vehicles/${vehicleId}`,
        filename,
      );

      // Get current image count to determine order
      const [{ count }] = await this.dataSource.query(
        'SELECT COUNT(*) FROM vehicle_images WHERE vehicle_id = $1',
        [vehicleId],
      );

      const isPrimary = parseInt(count) === 0 && i === 0;

      const [image] = await this.dataSource.query(
        `INSERT INTO vehicle_images (id, vehicle_id, url, thumbnail_url, cdn_key, order_index, is_primary)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [uuidv4(), vehicleId, url, thumbnailUrl, key, parseInt(count) + i, isPrimary],
      );

      uploaded.push(image);
    }

    this.logger.log(`Uploaded ${uploaded.length} images for vehicle ${vehicleId}`);

    return { uploaded: uploaded.length, images: uploaded };
  }
}
