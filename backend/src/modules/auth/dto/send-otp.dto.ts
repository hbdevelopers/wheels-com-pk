// backend/src/modules/auth/dto/send-otp.dto.ts
import { IsString, Matches, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({ example: '03001234567', description: 'Pakistani mobile number' })
  @IsString()
  @Matches(/^(\+92|0)[3][0-9]{9}$/, {
    message: 'Must be a valid Pakistani mobile number (e.g., 03001234567)',
  })
  phone: string;
}
