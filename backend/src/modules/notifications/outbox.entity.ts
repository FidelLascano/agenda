
import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm'

export type OutboxChannel = 'EMAIL'|'TELEGRAM'|'DISCORD'|'WHATSAPP'
export type OutboxStatus = 'QUEUED'|'RETRY'|'SENT'|'FAILED'

@Entity('outbox')
@Index('uq_outbox_dedupe', ['dedupe_key'], { unique: true })
export class OutboxEntity {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ type:'varchar', length: 20 }) channel!: OutboxChannel
  @Column({ type:'varchar', length: 320, nullable: true }) to!: string | null
  @Column({ type:'varchar', length: 200, nullable: true }) subject!: string | null
  @Column({ type:'text', nullable: true }) message!: string | null
  @Column({ type:'jsonb', nullable: true }) payload!: any | null

  @Column({ type:'varchar', length: 10, default: 'QUEUED' }) status!: OutboxStatus
  @Column({ type:'int', default: 0 }) retry_count!: number
  @Column({ type:'timestamptz', nullable: true }) next_attempt_at!: Date | null
  @Column({ type:'text', nullable: true }) last_error!: string | null

  @Column({ type:'varchar', length: 200, nullable: true }) dedupe_key!: string | null

  @CreateDateColumn({ type:'timestamptz' }) created_at!: Date
  @UpdateDateColumn({ type:'timestamptz' }) updated_at!: Date
}
