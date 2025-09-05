import { MigrationInterface, QueryRunner } from "typeorm";

export class Iter4Registrations20250901221102 implements MigrationInterface {
  name = 'Iter4Registrations20250901221102';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Waitlist position (nullable)
    await queryRunner.query(`
      ALTER TABLE "event_registrations"
      ADD COLUMN IF NOT EXISTS "waitlist_position" integer
    `);

    // Status domain constraint
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_regs_status'
        ) THEN
          ALTER TABLE "event_registrations"
          ADD CONSTRAINT "chk_regs_status"
          CHECK ("status" IN ('REGISTERED','CANCELLED','WAITLIST'));
        END IF;
      END $$;
    `);

    // Partial index to speed up promotions from waitlist
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_regs_waitlist"
      ON "event_registrations" ("event_id", "waitlist_position")
      WHERE "status" = 'WAITLIST'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_regs_waitlist"
    `);
    await queryRunner.query(`
      ALTER TABLE "event_registrations" DROP CONSTRAINT IF EXISTS "chk_regs_status"
    `);
    await queryRunner.query(`
      ALTER TABLE "event_registrations" DROP COLUMN IF EXISTS "waitlist_position"
    `);
  }
}
