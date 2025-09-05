
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm'
import { EventTypeEntity } from './event-type.entity'

@Entity('events')
export class EventEntity {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Index() @Column({ type:'varchar', length: 200 }) title!: string
  @Column({ type:'timestamptz' }) start_at!: Date
  @Column({ type:'timestamptz' }) end_at!: Date
  @Column({ type:'varchar', length: 200, nullable: true }) location!: string | null
  @Column({ type:'text', nullable: true }) description!: string | null
  @Column({ type:'varchar', length: 64 }) owner_id!: string
  @Index() @Column({ type:'uuid', nullable: true }) type_id!: string | null
  @ManyToOne(()=> EventTypeEntity, { nullable: true }) @JoinColumn({ name:'type_id' }) type?: EventTypeEntity | null
  @Column({ type:'int', default: 1 }) capacity!: number
  @Column({ type:'varchar', length: 200, nullable: true }) rrule!: string | null
  @CreateDateColumn({ type:'timestamptz' }) created_at!: Date
  @UpdateDateColumn({ type:'timestamptz' }) updated_at!: Date
  @DeleteDateColumn({ type:'timestamptz', nullable: true }) deleted_at!: Date | null
}
