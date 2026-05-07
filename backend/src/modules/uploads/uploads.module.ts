// backend/src/modules/uploads/uploads.module.ts
import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { R2Service } from './r2.service';

@Module({
  providers: [UploadsService, R2Service],
  exports: [UploadsService],
})
export class UploadsModule {}
