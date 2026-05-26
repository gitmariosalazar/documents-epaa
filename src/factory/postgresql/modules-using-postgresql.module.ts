import { Module } from '@nestjs/common';
import { PostgresqlDocumentsModule } from '../../modules/documents/infrastructure/modules/postgresql/postgresql.documents.module';

@Module({
  imports: [PostgresqlDocumentsModule],
  controllers: [],
  providers: [],
  exports: [],
})
export class AppDocumentsModulesUsingPostgreSQL {}
