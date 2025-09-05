
import { MigrationInterface, QueryRunner } from "typeorm";

export class Iter6NotificationsLog20250901222139 implements MigrationInterface {
  name = 'Iter6NotificationsLog20250901222139'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "notifications" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "channel" varchar NOT NULL,
        "template" varchar NOT NULL,
        "subject" varchar NULL,
        "text" text NOT NULL,
        "status" varchar NOT NULL DEFAULT 'SENT',
        "error" text NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "fk_notifications_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_notifications_user_created" ON "notifications"("user_id","created_at" DESC)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_notifications_user_created"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "notifications"`);
  }
}
