
import { MigrationInterface, QueryRunner } from "typeorm";

export class OutboxTable016 implements MigrationInterface {
    name = 'OutboxTable016'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "outbox" (
          "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          "channel" varchar(20) NOT NULL,
          "to" varchar(320),
          "subject" varchar(200),
          "message" text,
          "payload" jsonb,
          "status" varchar(10) NOT NULL DEFAULT 'QUEUED',
          "retry_count" int NOT NULL DEFAULT 0,
          "next_attempt_at" timestamptz,
          "last_error" text,
          "dedupe_key" varchar(200),
          "created_at" timestamptz NOT NULL DEFAULT now(),
          "updated_at" timestamptz NOT NULL DEFAULT now()
        )`);
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "uq_outbox_dedupe" ON "outbox" ("dedupe_key") WHERE dedupe_key IS NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "uq_outbox_dedupe"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "outbox"`);
    }
}
