import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import type { EnvironmentVariables } from '../../config/env.validation';
import type { FeedItem } from '../feed/feed.mapper';
import { Article } from './article.entity';
import { ArticlePageDto } from './dto/article-page.dto';
import type { FindArticlesQuery } from './dto/find-articles.query';
import type { UpdateArticleDto } from './dto/update-article.dto';

@Injectable()
export class ArticleService {
  private readonly pageSize: number;

  constructor(
    @InjectRepository(Article) private readonly articleRepository: Repository<Article>,
    config: ConfigService<EnvironmentVariables, true>,
  ) {
    this.pageSize = config.get('ARTICLES_PAGE_SIZE', { infer: true });
  }

  public async findPage({ page, blogId, categoryId }: FindArticlesQuery): Promise<ArticlePageDto> {
    const query = this.articleRepository
      .createQueryBuilder('article')
      .orderBy('article.date', 'DESC')
      .addOrderBy('article.id', 'DESC')
      .skip((page - 1) * this.pageSize)
      .take(this.pageSize);

    if (blogId) {
      query.andWhere('article.blogId = :blogId', { blogId });
    }

    if (categoryId) {
      query.innerJoin('article.blog', 'blog').andWhere('blog.categoryId = :categoryId', { categoryId });
    }

    const [items, total] = await query.getManyAndCount();
    return new ArticlePageDto(items, total, page, this.pageSize);
  }

  public async findOne(id: string): Promise<Article> {
    return await this.articleRepository.findOneByOrFail({ id });
  }

  public async update(id: string, data: UpdateArticleDto): Promise<Article> {
    const article = await this.findOne(id);
    return await this.articleRepository.save({ ...article, ...data });
  }

  /** Inserts feed items of a blog, silently skipping the ones that already exist. */
  public async insertFeedItems(blogId: string, items: FeedItem[]): Promise<void> {
    if (items.length === 0) {
      return;
    }

    await this.articleRepository
      .createQueryBuilder()
      .insert()
      .values(items.map(item => ({ ...item, blogId })))
      .orIgnore()
      .execute();
  }
}
