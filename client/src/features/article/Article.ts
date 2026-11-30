export interface Article {
  id: string;
  title: string;
  date: string;
  link: string;
  content: string;
  read: boolean;
  blogId: string;
}

export interface ArticleFilter {
  blogId?: string;
  categoryId?: string;
}
