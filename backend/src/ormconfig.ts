import { DataSourceOptions } from 'typeorm';

function bool(v: any, def = false): boolean {
  if (v === undefined || v === null) return def;
  const s = String(v).toLowerCase();
  return ['1','true','yes','on'].includes(s);
}

export function typeOrmOptions(): DataSourceOptions {
  const ssl = bool(process.env.DB_SSL, false);
  const logging = bool(process.env.DB_LOG, false);
  const port = Number(process.env.DB_PORT || 5432);

  return {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port,
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'postgres',
    database: process.env.DB_NAME || 'agenda',
    ssl: ssl ? { rejectUnauthorized: false } as any : false,
    synchronize: false,
    migrationsTableName: 'migrations',
    logging,
    entities: [__dirname + '/schemas/*.{ts,js}'],
    migrations: [__dirname + '/migrations/*.{ts,js}'],
  };
}

// Backwards compatibility with existing code that awaits a Promise
export async function typeOrmConfig() {
  return typeOrmOptions();
}
