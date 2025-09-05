
import { MigrationInterface, QueryRunner } from "typeorm";

export class UsersLocaleTimezone037 implements MigrationInterface {
  name = 'UsersLocaleTimezone037'
  public async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS locale varchar(12)`);
    await q.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS timezone varchar(64)`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_users_locale ON users(locale)`);
  }
  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX IF EXISTS idx_users_locale`);
    await q.query(`ALTER TABLE users DROP COLUMN IF EXISTS timezone`);
    await q.query(`ALTER TABLE users DROP COLUMN IF EXISTS locale`);
  }
}
