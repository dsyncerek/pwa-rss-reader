import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';

export class FindArticlesQuery {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page: number = 1;

  @IsUUID()
  @IsOptional()
  blogId?: string;

  @IsUUID()
  @IsOptional()
  categoryId?: string;
}
