import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from '../common/components/Layout';
import { ArticlePage } from '../features/article/components/ArticlePage';
import { ArticlesPage } from '../features/article/components/ArticlesPage';

export const routes = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <ArticlesPage /> },
      { path: 'article/:id', element: <ArticlePage /> },
      { path: 'category/:id', element: <ArticlesPage filterBy="categoryId" /> },
      { path: 'blog/:id', element: <ArticlesPage filterBy="blogId" /> },
      {
        path: 'manage',
        lazy: async () => ({ Component: (await import('../features/manage/ManageContentPage')).ManageContentPage }),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
