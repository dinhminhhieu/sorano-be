import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateEmailTemplateDto } from './dto/email-template/create-email-template.dto';
import { UpdateEmailTemplateDto } from './dto/email-template/update-email-template.dto';

@Injectable()
export class EmailTemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }) {
    const { page = 1, limit = 20, search, isActive } = filters;
    const where: Prisma.EmailTemplateWhereInput = {
      isDeleted: false,
      ...(isActive != null && { isActive }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { subject: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.emailTemplate.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.emailTemplate.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id },
    });
    if (!template || template.isDeleted) {
      throw new NotFoundException('Mẫu email không tồn tại');
    }
    return template;
  }

  async create(dto: CreateEmailTemplateDto, createdBy?: string) {
    return this.prisma.emailTemplate.create({
      data: { ...dto, createdBy },
    });
  }

  async update(id: string, dto: UpdateEmailTemplateDto) {
    await this.findById(id);
    return this.prisma.emailTemplate.update({
      where: { id },
      data: { ...dto },
    });
  }

  // Soft delete: isDeleted=true thay vì xoá cứng
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.emailTemplate.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), isActive: false },
    });
  }
}
