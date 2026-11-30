import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { Blog } from '../blog/blog.entity';
import { Category } from './category.entity';
import type { CreateCategoryDto } from './dto/create-category.dto';
import type { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category) private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Blog) private readonly blogRepository: Repository<Blog>,
  ) {}

  public async findAll(): Promise<Category[]> {
    return await this.categoryRepository.find({ order: { name: 'ASC' } });
  }

  public async findOne(id: string): Promise<Category> {
    return await this.categoryRepository.findOneByOrFail({ id });
  }

  public async create(data: CreateCategoryDto): Promise<Category> {
    return await this.categoryRepository.save(this.categoryRepository.create(data));
  }

  public async update(id: string, data: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    return await this.categoryRepository.save({ ...category, ...data });
  }

  public async delete(id: string): Promise<void> {
    if (await this.blogRepository.existsBy({ categoryId: id })) {
      throw new ConflictException('Category still contains blogs. Move or delete them first.');
    }

    const { affected } = await this.categoryRepository.delete(id);

    if (!affected) {
      throw new NotFoundException('Category not found.');
    }
  }
}
