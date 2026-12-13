import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ScheduleRepository } from "../../repository/schedule/schedule.repository.js";
import { ScheduleCreateDTO, ScheduleQueryDTO, ScheduleUpdateDTO } from "../../domain/dto/schedule.dto.js";
import { MemberRepository } from "../../repository/member/member.repository.js";
import BoardException from "../../exception/board.exception.js";

@Injectable()
export class ScheduleService {
  constructor(
    private readonly scheduleRepository: ScheduleRepository,
    private readonly memberRepository: MemberRepository,
  ) {}

  async createSchedule(memberId: number, dto: ScheduleCreateDTO) {
    const foundMember = await this.memberRepository.findMemberById(memberId);
    if (!foundMember) {
      throw new BoardException("작성자 회원 정보를 찾을 수 없습니다.");
    }

    if (!dto.title || !dto.title.trim() || !dto.startDate || !dto.startDate.trim()) {
      throw new BadRequestException("일정 제목과 시작일을 입력해주세요.");
    }

    if (dto.endDate && dto.endDate.trim() && dto.endDate.trim() < dto.startDate.trim()) {
      throw new BadRequestException("종료일은 시작일보다 빠를 수 없습니다.");
    }

    return await this.scheduleRepository.saveSchedule(memberId, dto);
  }

  async getSchedules(query: ScheduleQueryDTO) {
    const trimmedCategory = query.category ? query.category.trim() : "";
    const items = await this.scheduleRepository.findSchedules(
      query.year,
      query.month,
      trimmedCategory,
    );

    return {
      data: items,
      totalCount: items.length,
    };
  }

  async getScheduleDetail(id: number) {
    const existing = await this.scheduleRepository.findScheduleById(id);
    if (!existing) {
      throw new NotFoundException("학사일정을 찾을 수 없습니다.");
    }
    return existing;
  }

  async updateSchedule(id: number, memberId: number, dto: ScheduleUpdateDTO) {
    const existing = await this.scheduleRepository.findScheduleById(id);
    if (!existing) {
      throw new NotFoundException("학사일정을 찾을 수 없습니다.");
    }

    if (existing.memberId !== memberId) {
      throw new BoardException("본인이 등록한 학사일정만 수정할 수 있습니다.");
    }

    if (dto.title !== undefined && !dto.title.trim()) {
      throw new BadRequestException("일정 제목을 입력해주세요.");
    }

    const nextStart = dto.startDate !== undefined ? dto.startDate.trim() : existing.startDate;
    const nextEnd = dto.endDate !== undefined ? dto.endDate.trim() : (existing.endDate ? existing.endDate : "");

    if (nextEnd && nextEnd < nextStart) {
      throw new BadRequestException("종료일은 시작일보다 빠를 수 없습니다.");
    }

    return await this.scheduleRepository.updateScheduleById(id, dto);
  }

  async deleteSchedule(id: number, memberId: number) {
    const existing = await this.scheduleRepository.findScheduleById(id);
    if (!existing) {
      throw new NotFoundException("학사일정을 찾을 수 없습니다.");
    }

    if (existing.memberId !== memberId) {
      throw new BoardException("본인이 등록한 학사일정만 삭제할 수 있습니다.");
    }

    await this.scheduleRepository.deleteScheduleById(id);
  }
}