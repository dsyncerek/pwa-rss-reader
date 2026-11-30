import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleModule } from '../article/article.module';
import { CategoryModule } from '../category/category.module';
import { FeedModule } from '../feed/feed.module';
import { BlogController } from './blog.controller';
import { Blog } from './blog.entity';
import { BlogRefreshScheduler } from './blog-refresh.scheduler';
import { BlogService } from './blog.service';

@Module({
  imports: [TypeOrmModule.forFeature([Blog]), FeedModule, ArticleModule, CategoryModule],
  controllers: [BlogController],
  providers: [BlogService, BlogRefreshScheduler],
})
export class BlogModule {}
