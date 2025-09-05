
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm'

@Entity('audit_log')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Index() @Column({ type:'varchar', length: 40 }) action!: string
  @Index() @Column({ type:'varchar', length: 40 }) entity!: string
  @Index() @Column({ type:'varchar', length: 64 }) entity_id!: string

  @Index() @Column({ type:'varchar', length: 64, nullable: true }) actor_id!: string | null
  @Column({ type:'varchar', length: 20, nullable: true }) actor_role!: string | null
  @Column({ type:'varchar', length: 320, nullable: true }) actor_email!: string | null

  @Column({ type:'jsonb', nullable: true }) before!: any | null
  @Column({ type:'jsonb', nullable: true }) after!: any | null
  @Column({ type:'jsonb', nullable: true }) meta!: any | null

  @Column({ type:'varchar', length: 48, nullable: true }) ip!: string | null
  @Column({ type:'varchar', length: 256, nullable: true }) ua!: string | null

  @CreateDateColumn({ type:'timestamptz' }) created_at!: Date
}
