
import { MigrationInterface, QueryRunner } from "typeorm";

export class IntegrityApiStable030 implements MigrationInterface {
  name = 'IntegrityApiStable030'
  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
    await q.query(`ALTER TABLE events ADD CONSTRAINT IF NOT EXISTS chk_events_time CHECK (end_at > start_at)`);
    await q.query(`ALTER TABLE events ADD CONSTRAINT IF NOT EXISTS chk_events_capacity CHECK (capacity >= 1)`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_events_start_at ON events(start_at) WHERE deleted_at IS NULL`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_events_owner_start ON events(owner_id, start_at) WHERE deleted_at IS NULL`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_events_title_trgm ON events USING GIN (title gin_trgm_ops)`);
    await q.query(`ALTER TABLE registrations ADD CONSTRAINT IF NOT EXISTS chk_regs_status CHECK (status IN ('HOLD','REGISTERED','WAITLIST','CANCELLED','EXPIRED'))`);
    await q.query(`CREATE UNIQUE INDEX IF NOT EXISTS ux_regs_ev_user_active ON registrations(event_id, user_id) WHERE status IN ('HOLD','REGISTERED','WAITLIST')`);
  }
  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX IF EXISTS ux_regs_ev_user_active`);
    await q.query(`ALTER TABLE registrations DROP CONSTRAINT IF EXISTS chk_regs_status`);
    await q.query(`DROP INDEX IF EXISTS idx_events_title_trgm`);
    await q.query(`DROP INDEX IF EXISTS idx_events_owner_start`);
    await q.query(`DROP INDEX IF EXISTS idx_events_start_at`);
    await q.query(`ALTER TABLE events DROP CONSTRAINT IF EXISTS chk_events_capacity`);
    await q.query(`ALTER TABLE events DROP CONSTRAINT IF EXISTS chk_events_time`);
  }
}
