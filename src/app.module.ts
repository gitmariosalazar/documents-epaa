import { Module } from '@nestjs/common';
import { AppController } from './app/controller/app.controller';
import { AppService } from './app/service/app.service';
import { HomeModule } from './app/module/home.module';
import { AppDocumentsModulesUsingPostgreSQL } from './factory/postgresql/modules-using-postgresql.module';
import { AppDocumentsModulesUsingMySQL } from './factory/mysql/modules-using-mysql.module';
import { DatabasePersistenceModule } from './shared/connections/database/database-persistence.module';
import { environments } from './settings/environments/environments';
import { ServeStaticModule } from '@nestjs/serve-static';
import * as path from 'path';

const readingModules =
  environments.DATABASE_TYPE === 'mysql'
    ? AppDocumentsModulesUsingMySQL
    : AppDocumentsModulesUsingPostgreSQL;

@Module({
  imports: [
    HomeModule,
    readingModules,
    DatabasePersistenceModule,
    ServeStaticModule.forRoot({
      rootPath: path.isAbsolute(environments.FILE_STORAGE_PATH)
        ? environments.FILE_STORAGE_PATH
        : path.resolve(process.cwd(), environments.FILE_STORAGE_PATH),
      serveRoot: '/uploads',
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
