import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { env } from './config/env';

export async function createApp() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  return app;
}

async function bootstrap() {
  const app = await createApp();
  app.enableShutdownHooks(); // đóng pool CSDL khi nhận SIGINT/SIGTERM
  await app.listen(env.port);
  console.log(`API chạy tại http://localhost:${env.port}/api`);
}

if (require.main === module) {
  bootstrap();
}
