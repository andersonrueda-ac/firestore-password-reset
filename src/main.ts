import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { initializeFirestore } from './firestore/firestore.provider';

async function bootstrap() {
  initializeFirestore();

  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 App running on http://localhost:3000`);
}
bootstrap();
