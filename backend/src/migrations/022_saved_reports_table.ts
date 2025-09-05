
import { MigrationInterface, QueryRunner } from "typeorm";

export class SavedReports022 implements MigrationInterface {
    name = 'SavedReports022'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "saved_reports" (
          "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          "name" varchar(200) NOT NULL,
          "owner_id" varchar(64) NOT NULL,
          "filters" jsonb,
          "frequency" varchar(16) NOT NULL DEFAULT 'DAILY',
          "time_of_day" varchar(40),
          "timezone" varchar(64),
          "channels" varchar[] NOT NULL DEFAULT '{}'::varchar[],
          "recipients" jsonb,
          "next_run_at" timestamptz,
          "last_run_at" timestamptz,
          "created_at" timestamptz NOT NULL DEFAULT now(),
          "updated_at" timestamptz NOT NULL DEFAULT now()
        )`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_saved_reports_name" ON "saved_reports"("name")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_saved_reports_owner" ON "saved_reports"("owner_id")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_saved_reports_next" ON "saved_reports"("next_run_at")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "saved_reports"`);
    }
}
