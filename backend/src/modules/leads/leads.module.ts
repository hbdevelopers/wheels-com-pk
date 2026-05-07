// backend/src/modules/leads/leads.module.ts
import { Module } from '@nestjs/common';
import { DealersModule } from '../dealers/dealers.module';

@Module({ imports: [DealersModule] })
export class LeadsModule {}
