import { MigrationInterface, QueryRunner } from "typeorm";

export class Iter3EventsUX20250901215732 implements MigrationInterface {
  name = 'Iter3EventsUX20250901215732';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // capacity column (nullable) with positive check only when not null
    await queryRunner.query(`
      ALTER TABLE "events"
      ADD COLUMN IF NOT EXISTS "capacity" integer
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_events_capacity_positive'
        ) THEN
          ALTER TABLE "events"
          ADD CONSTRAINT "chk_events_capacity_positive"
          CHECK ("capacity" IS NULL OR "capacity" > 0);
        END IF;
      END $$;
    `);

    // helpful index on location lookups
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_events_location" ON "events"("location")
    `);

    // time consistency: end_at must be after start_at
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_events_time'
        ) THEN
          ALTER TABLE "events"
          ADD CONSTRAINT "chk_events_time"
          CHECK ("end_at" > "start_at");
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "events" DROP CONSTRAINT IF EXISTS "chk_events_time"
    `);
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_events_location"
    `);
    await queryRunner.query(`
      ALTER TABLE "events" DROP CONSTRAINT IF EXISTS "chk_events_capacity_positive"
    `);
    await queryRunner.query(`
      ALTER TABLE "events" DROP COLUMN IF EXISTS "capacity"
    `);
  }
}
