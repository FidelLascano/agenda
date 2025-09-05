
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm'

@Entity('event_types')
export class EventTypeEntity {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ type:'varchar', length: 100 }) name!: string
  @Column({ type:'varchar', length: 200, nullable: true }) description!: string | null
  @CreateDateColumn({ type:'timestamptz' }) created_at!: Date
  @UpdateDateColumn({ type:'timestamptz' }) updated_at!: Date
  @DeleteDateColumn({ type:'timestamptz', nullable: true }) deleted_at!: Date | null
}
