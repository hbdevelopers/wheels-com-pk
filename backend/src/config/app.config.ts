// backend/src/config/app.config.ts
import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  env: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  adminUrl: process.env.ADMIN_URL || 'http://localhost:3002',
  webUrl: process.env.WEB_URL || 'http://localhost:3000',
  openaiKey: process.env.OPENAI_API_KEY,
  expoAccessToken: process.env.EXPO_ACCESS_TOKEN,
  resendApiKey: process.env.RESEND_API_KEY,
  emailFrom: process.env.EMAIL_FROM || 'wheels.com.pk <noreply@wheels.com.pk>',
}));
