// backend/src/modules/vehicles/dto/create-vehicle.dto.ts
import { IsString, IsNumber, IsEnum, IsOptional, IsBoolean,
  IsArray, Min, Max, Length, IsInt } from 'class-validator';

export class CreateVehicleDto {
  @IsEnum(['car', 'bike', 'auto_part', 'number_plate', 'truck', 'van'])
  vehicle_type: string;

  @IsString() @Length(10, 500)
  title: string;

  @IsOptional() @IsString()
  title_urdu?: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsString()
  description_urdu?: string;

  @IsString() @Length(1, 100)
  make: string;

  @IsString() @Length(1, 100)
  model: string;

  @IsOptional() @IsString() @Length(0, 100)
  variant?: string;

  @IsInt() @Min(1990) @Max(2030)
  year: number;

  @IsOptional() @IsString()
  color?: string;

  @IsOptional() @IsEnum(['sedan', 'suv', 'hatchback', 'coupe', 'pickup', 'van', 'minivan', 'crossover', 'convertible', 'wagon'])
  body_type?: string;

  @IsOptional() @IsEnum(['petrol', 'diesel', 'hybrid', 'electric', 'cng', 'lpg'])
  fuel_type?: string;

  @IsOptional() @IsEnum(['manual', 'automatic', 'semi_automatic', 'cvt'])
  transmission?: string;

  @IsOptional() @IsEnum(['local', 'imported'])
  assembly?: string;

  @IsEnum(['new', 'used', 'certified_used'])
  condition_type: string;

  @IsOptional() @IsInt() @Min(50) @Max(10000)
  engine_capacity?: number;

  @IsOptional() @IsInt() @Min(0)
  mileage?: number;

  @IsOptional() @IsString()
  registered_city?: string;

  @IsOptional() @IsInt()
  registration_year?: number;

  @IsOptional() @IsString()
  vin?: string;

  @IsOptional() @IsString()
  chassis_number?: string;

  @IsNumber() @Min(1)
  price: number;

  @IsOptional() @IsBoolean()
  price_negotiable?: boolean;

  @IsString() @Length(1, 100)
  city: string;

  @IsOptional() @IsString()
  area?: string;

  @IsOptional() @IsArray() @IsString({ each: true })
  features?: string[];
}

export class UpdateVehicleDto extends CreateVehicleDto {}
