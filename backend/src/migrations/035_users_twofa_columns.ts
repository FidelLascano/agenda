
import { MigrationInterface, QueryRunner } from "typeorm";

export class UsersTwofaColumns035 implements MigrationInterface {
  name = 'UsersTwofaColumns035'
  public async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS twofa_enabled boolean NOT NULL DEFAULT false`);
    await q.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS twofa_secret text`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_users_twofa_enabled ON users(twofa_enabled)`);
  }
  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX IF EXISTS idx_users_twofa_enabled`);
    await q.query(`ALTER TABLE users DROP COLUMN IF EXISTS twofa_secret`);
    await q.query(`ALTER TABLE users DROP COLUMN IF EXISTS twofa_enabled`);
  }
}
