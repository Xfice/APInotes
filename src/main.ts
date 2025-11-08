import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  const origin = configService.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
  app.enableCors({ origin, credentials: true });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Notes API')
    .setDescription('RESTful Notes API secured with Google OAuth and JWT')
    .setVersion('1.0')
    .addCookieAuth('jwt', { type: 'http', in: 'Cookie' })
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
