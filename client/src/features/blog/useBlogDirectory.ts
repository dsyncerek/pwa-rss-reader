import { useMemo } from 'react';
import { useGetCategoriesQuery } from '../category/category.api';
import type { Category } from '../category/Category';
import { useGetBlogsQuery } from './blog.api';
import type { Blog } from './Blog';

const empty: never[] = [];

/** Blogs and categories with lookups by id, used to label articles. */
export function useBlogDirectory() {
  const blogsQuery = useGetBlogsQuery();
  const categoriesQuery = useGetCategoriesQuery();
  const blogs = blogsQuery.data ?? empty;
  const categories = categoriesQuery.data ?? empty;

  return useMemo(() => {
    const blogById = new Map<string, Blog>(blogs.map(blog => [blog.id, blog]));
    const categoryById = new Map<string, Category>(categories.map(category => [category.id, category]));

    return {
      blogs,
      categories,
      blogById,
      categoryById,
      isLoading: blogsQuery.isLoading || categoriesQuery.isLoading,
      error: blogsQuery.error ?? categoriesQuery.error,
    };
  }, [blogs, categories, blogsQuery.isLoading, categoriesQuery.isLoading, blogsQuery.error, categoriesQuery.error]);
}
