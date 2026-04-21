import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prismaService: PrismaService) { }

  async create(createUserDto: CreateUserDto) {
    return this.prismaService.user.create({
      data: createUserDto,
      select: { email: true, name: true, id: true },
    });
  }

  async findAll({ page, limit, sortBy,
    order, }: {
      page: number; limit: number, sortBy: string;
      order: 'asc' | 'desc';
    }) {
    const skip = (page - 1) * limit;

    const allowedSortFields = ['id', 'email', 'createdAt'];
    if (!allowedSortFields.includes(sortBy)) {
      sortBy = 'id';
    }

    const [data, total] = await Promise.all([
      this.prismaService.user.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        orderBy: {
          [sortBy]: order,
        },
      }),
      this.prismaService.user.count(),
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
    return this.prismaService.user.findUniqueOrThrow({ where: { id } });
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    const { password, ...rest } = updateUserDto;
    return this.prismaService.user.update({ where: { id }, data: rest });
  }

  updateRefreshToken(id: number, refreshToken: string | null) {
    return this.prismaService.user.update({ where: { id }, data: { refreshToken } });
  }

  remove(id: number) {
    return this.prismaService.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async findByEmail(email: string) {
    return this.prismaService.user.findUniqueOrThrow({ where: { email } });
  }
}
