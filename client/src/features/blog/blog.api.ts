import { api } from '../../app/api';
import type { Blog, SaveBlog } from './Blog';

export const blogApi = api.injectEndpoints({
  endpoints: build => ({
    getBlogs: build.query<Blog[], void>({
      query: () => 'blogs',
      providesTags: ['Blog'],
    }),
    saveBlog: build.mutation<Blog, SaveBlog>({
      query: ({ id, rss, categoryId }) =>
        id
          ? { url: `blogs/${id}`, method: 'PATCH', body: { categoryId } }
          : { url: 'blogs', method: 'POST', body: { rss, categoryId } },
      // a new blog brings new articles, a moved one changes category listings
      invalidatesTags: ['Blog', 'Article'],
    }),
    refreshBlog: build.mutation<Blog, string>({
      query: id => ({ url: `blogs/${id}/refresh`, method: 'POST' }),
      invalidatesTags: ['Blog', 'Article'],
    }),
    deleteBlog: build.mutation<void, string>({
      query: id => ({ url: `blogs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Blog', 'Article'],
    }),
  }),
});

export const { useGetBlogsQuery, useSaveBlogMutation, useRefreshBlogMutation, useDeleteBlogMutation } = blogApi;
