
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from 'typeorm';
import { EventType } from './event-type.entity';
import { User } from './user.entity';

@Entity({ name: 'events' })
export class EventEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column({ nullable: true, type: 'text' })
  description?: string;

  @ManyToOne(() => EventType, { nullable: true })
  @JoinColumn({ name: 'type_id' })
  type?: EventType | null;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'owner_id' })
  owner!: User;

  @Column({ nullable: true })
  location?: string;

  @Column({ name: 'is_all_day', default: false })
  isAllDay!: boolean;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  @Index()
  startsAt!: Date;

  @Column({ name: 'ends_at', type: 'timestamptz' })
  @Index()
  endsAt!: Date;

  @Column({ nullable: true, type: 'int' })
  capacity?: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;
}
