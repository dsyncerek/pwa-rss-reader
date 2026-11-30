import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Blog } from './blog.entity';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Controller('blogs')
@ApiTags('Blogs')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get()
  public async findAll(): Promise<Blog[]> {
    return await this.blogService.findAll();
  }

  @Get(':id')
  public async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Blog> {
    return await this.blogService.findOne(id);
  }

  /** Subscribes to an RSS feed and imports its current articles. */
  @Post()
  public async create(@Body() body: CreateBlogDto): Promise<Blog> {
    return await this.blogService.create(body);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  public async refreshAll(): Promise<Blog[]> {
    return await this.blogService.refreshAll();
  }

  @Post(':id/refresh')
  @HttpCode(HttpStatus.OK)
  public async refresh(@Param('id', ParseUUIDPipe) id: string): Promise<Blog> {
    return await this.blogService.refresh(id);
  }

  @Patch(':id')
  public async update(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateBlogDto): Promise<Blog> {
    return await this.blogService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  public async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.blogService.delete(id);
  }
}
