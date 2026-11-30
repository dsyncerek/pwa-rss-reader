import { PickType } from '@nestjs/swagger';
import { CreateBlogDto } from './create-blog.dto';

export class UpdateBlogDto extends PickType(CreateBlogDto, ['categoryId'] as const) {}
