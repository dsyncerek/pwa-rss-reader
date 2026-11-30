import { ApiHideProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Blog } from '../blog/blog.entity';

@Entity()
@Index(['blogId', 'link'], { unique: true })
@Index(['date'])
export class Article {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'timestamptz' })
  date: Date;

  @Column()
  link: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ default: false })
  read: boolean;

  @Column({ type: 'uuid' })
  blogId: string;

  @ManyToOne(() => Blog, blog => blog.articles, { nullable: false, onDelete: 'CASCADE' })
  @ApiHideProperty()
  blog?: Relation<Blog>;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
