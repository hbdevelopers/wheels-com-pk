// backend/src/modules/auth/dto/verify-otp.dto.ts
import { IsString, Length, IsOptional, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyOtpDto {
  @ApiProperty({ example: '03001234567' })
  @IsString()
  @Matches(/^(\+92|0)[3][0-9]{9}$/)
  phone: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  otp: string;

  @ApiProperty({ example: 'Ahmed Raza', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}
