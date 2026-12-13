import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../service/prisma/prisma.service.js";
import { ScheduleCreateDTO, ScheduleUpdateDTO } from "../../domain/dto/schedule.dto.js";

@Injectable()
export class ScheduleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async saveSchedule(memberId: number, dto: ScheduleCreateDTO) {
    return await this.prisma.academicSchedule.create({
      data: {
        title: dto.title.trim(),
        content: dto.content ? dto.content.trim() : null,
        startDate: dto.startDate.trim(),
        endDate: dto.endDate && dto.endDate.trim() ? dto.endDate.trim() : null,
        category: dto.category && dto.category.trim() ? dto.category.trim() : null,
        memberId,
      },
    });
  }

  async findSchedules(year?: number, month?: number, category?: string) {
    const where: any = {};

    if (category && category !== "all" && category !== "전체") {
      where.category = category;
    }

    if (year && month) {
      const mm = String(month).padStart(2, "0");
      const monthStart = `${year}-${mm}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const monthEnd = `${year}-${mm}-${String(lastDay).padStart(2, "0")}`;

      where.AND = [
        { startDate: { lte: monthEnd } },
        {
          OR: [
            { endDate: { gte: monthStart } },
            {
              AND: [
                { endDate: null },
                { startDate: { gte: monthStart } },
              ],
            },
          ],
        },
      ];
    } else if (year) {
      where.startDate = {
        gte: `${year}-01-01`,
        lte: `${year}-12-31`,
      };
    }

    return await this.prisma.academicSchedule.findMany({
      where,
      orderBy: [
        { startDate: "asc" },
        { id: "asc" },
      ],
    });
  }

  async findScheduleById(id: number) {
    return await this.prisma.academicSchedule.findUnique({
      where: { id },
    });
  }

  async updateScheduleById(id: number, dto: ScheduleUpdateDTO) {
    return await this.prisma.academicSchedule.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.content !== undefined ? { content: dto.content.trim() ? dto.content.trim() : null } : {}),
        ...(dto.startDate !== undefined ? { startDate: dto.startDate.trim() } : {}),
        ...(dto.endDate !== undefined ? { endDate: dto.endDate.trim() ? dto.endDate.trim() : null } : {}),
        ...(dto.category !== undefined ? { category: dto.category.trim() ? dto.category.trim() : null } : {}),
      },
    });
  }

  async deleteScheduleById(id: number) {
    return await this.prisma.academicSchedule.delete({
      where: { id },
    });
  }
}