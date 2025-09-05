
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm'
import { EventEntity } from './event.entity'

export type RegStatus = 'HOLD'|'REGISTERED'|'WAITLIST'|'CANCELLED'|'EXPIRED'

@Entity('registrations')
@Index(['event_id','status'])
export class RegistrationEntity {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Index() @Column({ type:'uuid' }) event_id!: string
  @ManyToOne(()=> EventEntity) @JoinColumn({ name:'event_id' }) event?: EventEntity
  @Index() @Column({ type:'varchar', length: 64 }) user_id!: string
  @Column({ type:'varchar', length: 20 }) status!: RegStatus
  @Column({ type:'int', nullable: true }) waitlist_position!: number | null
  @Column({ type:'timestamptz', nullable: true }) hold_expires_at!: Date | null
  @CreateDateColumn({ type:'timestamptz' }) created_at!: Date
  @UpdateDateColumn({ type:'timestamptz' }) updated_at!: Date
}
