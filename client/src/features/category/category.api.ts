import { api } from '../../app/api';
import type { Category, SaveCategory } from './Category';

export const categoryApi = api.injectEndpoints({
  endpoints: build => ({
    getCategories: build.query<Category[], void>({
      query: () => 'categories',
      providesTags: ['Category'],
    }),
    saveCategory: build.mutation<Category, SaveCategory>({
      query: ({ id, ...body }) =>
        id ? { url: `categories/${id}`, method: 'PATCH', body } : { url: 'categories', method: 'POST', body },
      invalidatesTags: ['Category'],
    }),
    deleteCategory: build.mutation<void, string>({
      query: id => ({ url: `categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Category'],
    }),
  }),
});

export const { useGetCategoriesQuery, useSaveCategoryMutation, useDeleteCategoryMutation } = categoryApi;
