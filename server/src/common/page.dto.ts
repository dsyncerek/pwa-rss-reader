export class PageDto<T> {
  items: T[];
  totalItems: number;
  pageCount: number;
  currentPage: number;

  constructor(items: T[], totalItems: number, currentPage: number, pageSize: number) {
    this.items = items;
    this.totalItems = totalItems;
    this.currentPage = currentPage;
    this.pageCount = Math.ceil(totalItems / pageSize);
  }
}
