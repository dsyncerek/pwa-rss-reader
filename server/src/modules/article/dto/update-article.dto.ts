import { IsBoolean } from 'class-validator';

export class UpdateArticleDto {
  @IsBoolean()
  read: boolean;
}
