
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity({ name: 'outbox' })
export class OutboxEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'aggregate_type', nullable: true })
  aggregateType?: string;

  @Column({ name: 'aggregate_id', type: 'uuid', nullable: true })
  aggregateId?: string;

  @Column()
  channel!: string; // email|telegram|whatsapp|discord

  @Column({ name: 'template_key', nullable: true })
  templateKey?: string;

  @Column({ type: 'jsonb', default: {} })
  payload!: Record<string, any>;

  @Column({ default: 'QUEUED' })
  @Index()
  status!: string; // QUEUED|RETRY|SENT|FAILED

  @Column({ default: 0, type: 'int' })
  attempts!: number;

  @Column({ name: 'next_attempt_at', type: 'timestamptz', nullable: true })
  nextAttemptAt?: Date | null;

  @Column({ name: 'idempotency_key', nullable: true, unique: true })
  idempotencyKey?: string | null;

  @Column({ nullable: true })
  error?: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt?: Date | null;
}
