import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ArticleService } from '../article/article.service';
import { CategoryService } from '../category/category.service';
import { FeedService } from '../feed/feed.service';
import { Blog } from './blog.entity';
import type { CreateBlogDto } from './dto/create-blog.dto';
import type { UpdateBlogDto } from './dto/update-blog.dto';

@Injectable()
export class BlogService {
  private readonly logger = new Logger(BlogService.name);

  constructor(
    @InjectRepository(Blog) private readonly blogRepository: Repository<Blog>,
    private readonly feedService: FeedService,
    private readonly articleService: ArticleService,
    private readonly categoryService: CategoryService,
  ) {}

  public async findAll(): Promise<Blog[]> {
    return await this.blogRepository.find({ order: { name: 'ASC' } });
  }

  public async findOne(id: string): Promise<Blog> {
    return await this.blogRepository.findOneByOrFail({ id });
  }

  public async create({ rss, categoryId }: CreateBlogDto): Promise<Blog> {
    await this.categoryService.findOne(categoryId);

    if (await this.blogRepository.existsBy({ rss })) {
      throw new ConflictException('This RSS feed has already been added.');
    }

    const feed = await this.feedService.fetchFeed(rss);
    const blog = await this.blogRepository.save(
      this.blogRepository.create({
        name: feed.title,
        link: feed.link,
        icon: feed.icon,
        rss,
        categoryId,
        refreshedAt: new Date(),
      }),
    );

    await this.articleService.insertFeedItems(blog.id, feed.items);
    return blog;
  }

  public async update(id: string, { categoryId }: UpdateBlogDto): Promise<Blog> {
    const blog = await this.findOne(id);
    await this.categoryService.findOne(categoryId);
    return await this.blogRepository.save({ ...blog, categoryId });
  }

  public async delete(id: string): Promise<void> {
    const { affected } = await this.blogRepository.delete(id);

    if (!affected) {
      throw new NotFoundException('Blog not found.');
    }
  }

  public async refresh(id: string): Promise<Blog> {
    const blog = await this.findOne(id);
    const feed = await this.feedService.fetchFeed(blog.rss);

    await this.articleService.insertFeedItems(blog.id, feed.items);
    return await this.blogRepository.save({
      ...blog,
      name: feed.title,
      link: feed.link,
      icon: feed.icon ?? blog.icon,
      refreshedAt: new Date(),
    });
  }

  public async refreshAll(): Promise<Blog[]> {
    const blogs = await this.findAll();
    const results = await Promise.allSettled(blogs.map(blog => this.refresh(blog.id)));

    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        this.logger.warn(`Failed to refresh "${blogs[index].name}": ${String(result.reason)}`);
      }
    });

    return await this.findAll();
  }
}
