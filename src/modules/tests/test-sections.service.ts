import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTestSectionDto } from './dto/create-test-section.dto';
import { UpdateTestSectionDto } from './dto/update-test-section.dto';

@Injectable()
export class TestSectionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByTestId(testId: string) {
    return this.prisma.testSection.findMany({
      where: { testId },
      orderBy: { order: 'asc' },
      include: { _count: { select: { questions: true } } },
    });
  }

  async findById(id: string) {
    const section = await this.prisma.testSection.findUnique({
      where: { id },
      include: { _count: { select: { questions: true } } },
    });
    if (!section) {
      throw new NotFoundException('Test section không tồn tại');
    }
    return section;
  }

  async create(dto: CreateTestSectionDto) {
    await this.assertTestExists(dto.testId);
    try {
      return await this.prisma.testSection.create({ data: dto });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateTestSectionDto) {
    await this.findById(id);
    if (dto.testId) {
      await this.assertTestExists(dto.testId);
    }
    try {
      return await this.prisma.testSection.update({ where: { id }, data: dto });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Hard delete: TestSection xoá thì Question/Result cascade theo schema
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.testSection.delete({ where: { id } });
  }

  private async assertTestExists(testId: string) {
    const test = await this.prisma.test.findUnique({ where: { id: testId } });
    if (!test || test.isDeleted) {
      throw new BadRequestException('testId không hợp lệ');
    }
  }

  private handleUniqueViolation(err: unknown): never | void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      const target = (err.meta?.target as string[] | undefined)?.join(', ');
      throw new ConflictException(
        `Trùng lặp: ${target ?? 'unknown'} (gợi ý: order trong cùng testId phải unique)`,
      );
    }
  }
}
