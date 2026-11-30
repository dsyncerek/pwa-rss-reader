import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockRepository } from '../../test/mock-repository';
import { Blog } from '../blog/blog.entity';
import { Category } from './category.entity';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let service: CategoryService;
  let categories: ReturnType<typeof mockRepository>;
  let blogs: ReturnType<typeof mockRepository>;

  beforeEach(async () => {
    categories = mockRepository();
    blogs = mockRepository();

    const moduleRef = await Test.createTestingModule({
      providers: [
        CategoryService,
        { provide: getRepositoryToken(Category), useValue: categories },
        { provide: getRepositoryToken(Blog), useValue: blogs },
      ],
    }).compile();

    service = moduleRef.get(CategoryService);
  });

  it('lists categories by name', async () => {
    categories.find.mockResolvedValue([]);

    await service.findAll();

    expect(categories.find).toHaveBeenCalledWith({ order: { name: 'ASC' } });
  });

  it('creates a category', async () => {
    await expect(service.create({ name: 'Tech' })).resolves.toEqual({ name: 'Tech' });
  });

  it('renames an existing category', async () => {
    categories.findOneByOrFail.mockResolvedValue({ id: 'c', name: 'Old' });

    await expect(service.update('c', { name: 'New' })).resolves.toEqual({ id: 'c', name: 'New' });
  });

  describe('delete', () => {
    it('refuses to delete a category that still has blogs', async () => {
      blogs.existsBy.mockResolvedValue(true);

      await expect(service.delete('c')).rejects.toBeInstanceOf(ConflictException);
      expect(blogs.existsBy).toHaveBeenCalledWith({ categoryId: 'c' });
      expect(categories.delete).not.toHaveBeenCalled();
    });

    it('deletes an empty category', async () => {
      blogs.existsBy.mockResolvedValue(false);
      categories.delete.mockResolvedValue({ affected: 1 });

      await expect(service.delete('c')).resolves.toBeUndefined();
    });

    it('throws when the category does not exist', async () => {
      blogs.existsBy.mockResolvedValue(false);
      categories.delete.mockResolvedValue({ affected: 0 });

      await expect(service.delete('c')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
