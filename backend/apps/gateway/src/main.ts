import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureGateway } from './gateway.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  configureGateway(app);
  await app.listen(3000);
}
bootstrap();
