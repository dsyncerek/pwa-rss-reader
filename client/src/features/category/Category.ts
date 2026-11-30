export interface Category {
  id: string;
  name: string;
}

export type SaveCategory = Pick<Category, 'name'> & { id?: string };
