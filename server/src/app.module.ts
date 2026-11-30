import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { type EnvironmentVariables, validateEnv } from './config/env.validation';
import { getTypeOrmConfig } from './config/typeorm.config';
import { ArticleModule } from './modules/article/article.module';
import { BlogModule } from './modules/blog/blog.module';
import { CategoryModule } from './modules/category/category.module';
import { HealthModule } from './modules/health/health.module';

const clientBuildPath = join(__dirname, '..', '..', 'client', 'dist');

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) =>
        getTypeOrmConfig({
          DATABASE_URL: config.get('DATABASE_URL', { infer: true }),
          DATABASE_SSL: config.get('DATABASE_SSL', { infer: true }),
          DATABASE_SYNCHRONIZE: config.get('DATABASE_SYNCHRONIZE', { infer: true }),
        }),
    }),
    ScheduleModule.forRoot(),
    // in production the API also serves the built PWA; in development Vite does
    ...(existsSync(clientBuildPath)
      ? [ServeStaticModule.forRoot({ rootPath: clientBuildPath, exclude: /^\/(api|openapi)(\/|-|$)/ })]
      : []),
    ArticleModule,
    BlogModule,
    CategoryModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    },
  ],
})
export class AppModule {}
