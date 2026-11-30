export interface Page<T> {
  items: T[];
  totalItems: number;
  pageCount: number;
  currentPage: number;
}
