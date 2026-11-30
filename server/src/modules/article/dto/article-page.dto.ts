import { PageDto } from '../../../common/page.dto';
import { Article } from '../article.entity';

// concrete subclass so that Swagger can describe the generic page
export class ArticlePageDto extends PageDto<Article> {
  declare items: Article[];
}
