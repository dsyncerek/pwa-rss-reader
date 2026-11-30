import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Article } from './article.entity';
import { ArticleService } from './article.service';
import { ArticlePageDto } from './dto/article-page.dto';
import { FindArticlesQuery } from './dto/find-articles.query';
import { UpdateArticleDto } from './dto/update-article.dto';

@Controller('articles')
@ApiTags('Articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  /** Newest articles first, optionally filtered by blog or category. */
  @Get()
  public async findPage(@Query() query: FindArticlesQuery): Promise<ArticlePageDto> {
    return await this.articleService.findPage(query);
  }

  @Get(':id')
  public async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Article> {
    return await this.articleService.findOne(id);
  }

  @Patch(':id')
  public async update(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateArticleDto): Promise<Article> {
    return await this.articleService.update(id, body);
  }
}
