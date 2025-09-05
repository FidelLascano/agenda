
import { MigrationInterface, QueryRunner } from "typeorm";

export class EventsRegs025 implements MigrationInterface {
    name = 'EventsRegs025'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "event_types" (
          "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          "name" varchar(100) NOT NULL,
          "description" varchar(200),
          "created_at" timestamptz NOT NULL DEFAULT now(),
          "updated_at" timestamptz NOT NULL DEFAULT now(),
          "deleted_at" timestamptz
        )`);

        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "events" (
          "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          "title" varchar(200) NOT NULL,
          "start_at" timestamptz NOT NULL,
          "end_at" timestamptz NOT NULL,
          "location" varchar(200),
          "description" text,
          "owner_id" varchar(64) NOT NULL,
          "type_id" uuid,
          "capacity" int NOT NULL DEFAULT 1,
          "rrule" varchar(200),
          "created_at" timestamptz NOT NULL DEFAULT now(),
          "updated_at" timestamptz NOT NULL DEFAULT now(),
          "deleted_at" timestamptz,
          CONSTRAINT "fk_events_type" FOREIGN KEY ("type_id") REFERENCES "event_types"("id") ON DELETE SET NULL
        )`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_events_title" ON "events"("title") WHERE deleted_at IS NULL`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_events_type" ON "events"("type_id") WHERE deleted_at IS NULL`);

        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "registrations" (
          "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          "event_id" uuid NOT NULL,
          "user_id" varchar(64) NOT NULL,
          "status" varchar(20) NOT NULL,
          "waitlist_position" int,
          "hold_expires_at" timestamptz,
          "created_at" timestamptz NOT NULL DEFAULT now(),
          "updated_at" timestamptz NOT NULL DEFAULT now(),
          CONSTRAINT "fk_regs_event" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE
        )`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_regs_event_status" ON "registrations"("event_id","status")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_regs_waitlist" ON "registrations"("event_id","waitlist_position") WHERE status='WAITLIST'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "registrations"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "events"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "event_types"`);
    }
}
