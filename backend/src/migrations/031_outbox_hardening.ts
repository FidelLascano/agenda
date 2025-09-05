import { MigrationInterface, QueryRunner } from "typeorm";

export class OutboxHardening031 implements MigrationInterface {
  name = 'OutboxHardening031';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "outbox"
      ADD COLUMN IF NOT EXISTS "attempts" int NOT NULL DEFAULT 0
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox"
      ADD COLUMN IF NOT EXISTS "max_attempts" int NOT NULL DEFAULT 8
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox"
      ADD COLUMN IF NOT EXISTS "last_error_code" varchar(64)
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox"
      ADD COLUMN IF NOT EXISTS "last_error_at" timestamptz
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox"
      ADD COLUMN IF NOT EXISTS "status" varchar(20) NOT NULL DEFAULT 'QUEUED'
    `);

    // Enforce allowed statuses
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_outbox_status'
        ) THEN
          ALTER TABLE "outbox"
          ADD CONSTRAINT "chk_outbox_status"
          CHECK ("status" IN ('QUEUED','RETRY','SENT','DEAD_LETTER'));
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "outbox" DROP CONSTRAINT IF EXISTS "chk_outbox_status"
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox" DROP COLUMN IF EXISTS "status"
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox" DROP COLUMN IF EXISTS "last_error_at"
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox" DROP COLUMN IF EXISTS "last_error_code"
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox" DROP COLUMN IF EXISTS "max_attempts"
    `);
    await queryRunner.query(`
      ALTER TABLE "outbox" DROP COLUMN IF EXISTS "attempts"
    `);
  }
}
