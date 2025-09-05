
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm'

export type ReportFrequency = 'DAILY'|'WEEKLY'|'MONTHLY'
export type ReportChannel = 'EMAIL'|'TELEGRAM'|'DISCORD'|'WHATSAPP'

@Entity('saved_reports')
export class SavedReport {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Index() @Column({ type: 'varchar', length: 200 }) name!: string
  @Index() @Column({ type: 'varchar', length: 64 }) owner_id!: string
  @Column({ type: 'jsonb', nullable: true }) filters!: any | null
  @Column({ type: 'varchar', length: 16, default: 'DAILY' }) frequency!: ReportFrequency
  @Column({ type: 'varchar', length: 40, nullable: true }) time_of_day!: string | null  // '08:00'
  @Column({ type: 'varchar', length: 64, nullable: true }) timezone!: string | null
  @Column({ type: 'varchar', array: true, default: '{}' }) channels!: ReportChannel[]
  @Column({ type: 'jsonb', nullable: true }) recipients!: any | null        // { email?:string[], telegram?:string[], ... }
  @Index() @Column({ type: 'timestamptz', nullable: true }) next_run_at!: Date | null
  @Column({ type: 'timestamptz', nullable: true }) last_run_at!: Date | null
  @CreateDateColumn({ type:'timestamptz' }) created_at!: Date
  @UpdateDateColumn({ type:'timestamptz' }) updated_at!: Date
}
