import { ApiHideProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Article } from '../article/article.entity';
import { Category } from '../category/category.entity';

@Entity()
export class Blog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  link: string;

  @Column({ unique: true })
  rss: string;

  @Column({ type: 'varchar', nullable: true })
  icon: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  refreshedAt: Date | null;

  @OneToMany(() => Article, article => article.blog)
  @ApiHideProperty()
  articles?: Relation<Article[]>;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => Category, category => category.blogs, { nullable: false, onDelete: 'RESTRICT' })
  @ApiHideProperty()
  category?: Relation<Category>;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
