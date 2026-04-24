import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // elimina campos no definidos en el DTO
      forbidNonWhitelisted: true, // lanza error si hay campos extra
      transform: true, // convierte tipos (string -> number, etc.)
    }),
  );
  //Agregue esto para el frontend
  app.enableCors({
    origin: ['http://localhost:5173'], // dominio del front (Vite) para conectarse al backend
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
