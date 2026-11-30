import { Transform } from 'class-transformer';
import { IsUrl, IsUUID } from 'class-validator';

export class CreateBlogDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  rss: string;

  @IsUUID()
  categoryId: string;
}
