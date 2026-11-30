export interface Blog {
  id: string;
  name: string;
  link: string;
  rss: string;
  icon: string | null;
  categoryId: string;
  refreshedAt: string | null;
}

export interface SaveBlog {
  id?: string;
  rss: string;
  categoryId: string;
}
