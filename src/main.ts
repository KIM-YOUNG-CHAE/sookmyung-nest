import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupSwagger } from './config/swagger/swagger.config.js';
import cookieParser from "cookie-parser"

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // swagger 설정
  setupSwagger(app)

  // 쿠키 사용
  app.use(cookieParser())

  // cors 설정
 const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((item) => item.trim())
    : ['http://localhost:3000'];

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'PUT', 'POST', 'DELETE'],
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 10000);
}
await bootstrap();
