
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './user.entity';
import { EventEntity } from './event.entity';
import { OutboxEntity } from './outbox.entity';

@Entity({ name: 'notifications' })
export class NotificationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  @Index()
  user?: User | null;

  @ManyToOne(() => EventEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'event_id' })
  @Index()
  event?: EventEntity | null;

  @Column()
  channel!: string;

  @Column({ default: 'QUEUED' })
  status!: string;

  @ManyToOne(() => OutboxEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'outbox_id' })
  outbox?: OutboxEntity | null;

  @Column({ type: 'jsonb', default: {} })
  meta!: Record<string, any>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
