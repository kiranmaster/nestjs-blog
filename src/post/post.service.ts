import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class PostService {
  constructor(private prismaService: PrismaService) { }
  create(createPostDto: CreatePostDto) {
    return this.prismaService.post.create({ data: createPostDto, });
  }

  async findAll({ page, limit, sortBy,
    order, }: {
      page: number; limit: number, sortBy: string;
      order: 'asc' | 'desc';
    }) {
    const skip = (page - 1) * limit;

    const allowedSortFields = ['id', 'title', 'createdAt'];
    if (!allowedSortFields.includes(sortBy)) {
      sortBy = 'id';
    }

    const [data, total] = await Promise.all([
      this.prismaService.post.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        orderBy: {
          [sortBy]: order,
        },
      }),
      this.prismaService.post.count({ where: { deletedAt: null } }),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  findOne(id: number) {
    return this.prismaService.post.findUniqueOrThrow({ where: { id } });
  }

  update(id: number, updatePostDto: UpdatePostDto) {
    return this.prismaService.post.update({ where: { id }, data: updatePostDto });
  }

  remove(id: number) {
    return this.prismaService.post.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
