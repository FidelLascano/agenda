
import { MigrationInterface, QueryRunner } from "typeorm";

export class Iter5UserChannels20250901221518 implements MigrationInterface {
  name = 'Iter5UserChannels20250901221518'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "telegram_id" varchar NULL`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "whatsapp_number" varchar NULL`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "discord_webhook_url" varchar NULL`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "allow_email" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "allow_telegram" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "allow_whatsapp" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "allow_discord" boolean NOT NULL DEFAULT false`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "allow_discord"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "allow_whatsapp"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "allow_telegram"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "allow_email"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "discord_webhook_url"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "whatsapp_number"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "telegram_id"`);
  }
}
