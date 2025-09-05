import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { typeOrmOptions } from './ormconfig';

export const AppDataSource = new DataSource(typeOrmOptions());

export async function createDataSource(): Promise<DataSource> {
  // Keep API compatibility
  return AppDataSource;
}

export default AppDataSource;
