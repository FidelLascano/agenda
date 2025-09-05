
import { MigrationInterface, QueryRunner } from "typeorm";

export class AuditLog021 implements MigrationInterface {
    name = 'AuditLog021'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "audit_log" (
          "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          "action" varchar(40) NOT NULL,
          "entity" varchar(40) NOT NULL,
          "entity_id" varchar(64) NOT NULL,
          "actor_id" varchar(64),
          "actor_role" varchar(20),
          "actor_email" varchar(320),
          "before" jsonb,
          "after" jsonb,
          "meta" jsonb,
          "ip" varchar(48),
          "ua" varchar(256),
          "created_at" timestamptz NOT NULL DEFAULT now()
        )`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_audit_action" ON "audit_log"("action")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_audit_entity" ON "audit_log"("entity")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_audit_entity_id" ON "audit_log"("entity_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "audit_log"`);
    }
}
