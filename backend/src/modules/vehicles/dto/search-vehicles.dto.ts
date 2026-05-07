// backend/src/modules/vehicles/dto/search-vehicles.dto.ts
import { IsOptional, IsString, IsNumber, IsBoolean, IsEnum, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SearchVehiclesDto {
  @ApiPropertyOptional() @IsOptional() @IsString() q?: string;
  @ApiPropertyOptional() @IsOptional() @IsEnum(['car', 'bike', 'auto_part', 'number_plate', 'truck', 'van']) vehicle_type?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() make?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() model?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() registered_city?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) min_price?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) max_price?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(1990) @Max(2025) min_year?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(1990) @Max(2025) max_year?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) min_mileage?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) max_mileage?: number;
  @ApiPropertyOptional() @IsOptional() @IsEnum(['petrol', 'diesel', 'hybrid', 'electric', 'cng', 'lpg']) fuel_type?: string;
  @ApiPropertyOptional() @IsOptional() @IsEnum(['manual', 'automatic', 'semi_automatic', 'cvt']) transmission?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() body_type?: string;
  @ApiPropertyOptional() @IsOptional() @IsEnum(['local', 'imported']) assembly?: string;
  @ApiPropertyOptional() @IsOptional() @IsEnum(['new', 'used', 'certified_used']) condition?: string;
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true' || value === true) @IsBoolean() inspected_only?: boolean;
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true' || value === true) @IsBoolean() dealer_only?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsEnum(['newest', 'oldest', 'price_asc', 'price_desc', 'mileage_asc', 'popular']) sort?: string = 'newest';
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(1) page?: number = 1;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(1) @Max(50) limit?: number = 20;
}

export class CreateVehicleDto {
  @IsEnum(['car', 'bike', 'auto_part', 'number_plate', 'truck', 'van']) vehicle_type: string;
  @IsString() title: string;
  @IsOptional() @IsString() title_urdu?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() description_urdu?: string;
  @IsString() make: string;
  @IsString() model: string;
  @IsOptional() @IsString() variant?: string;
  @IsNumber() @Min(1990) @Max(new Date().getFullYear() + 1) year: number;
  @IsOptional() @IsString() color?: string;
  @IsOptional() @IsString() body_type?: string;
  @IsOptional() @IsString() fuel_type?: string;
  @IsOptional() @IsString() transmission?: string;
  @IsOptional() @IsString() assembly?: string;
  @IsEnum(['new', 'used', 'certified_used']) condition_type: string;
  @IsOptional() @IsNumber() engine_capacity?: number;
  @IsOptional() @IsNumber() mileage?: number;
  @IsOptional() @IsString() registered_city?: string;
  @IsOptional() @IsNumber() registration_year?: number;
  @IsOptional() @IsString() vin?: string;
  @IsOptional() @IsString() chassis_number?: string;
  @IsNumber() @Min(1) price: number;
  @IsOptional() @IsBoolean() price_negotiable?: boolean;
  @IsString() city: string;
  @IsOptional() @IsString() area?: string;
  @IsOptional() features?: string[];
}

export class UpdateVehicleDto extends CreateVehicleDto {}
