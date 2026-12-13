// src/controller/schedule/schedule.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import { ApiOperation, ApiQuery } from "@nestjs/swagger";
import type { AuthRequest } from "../../type/auth.type.js";
import { JwtTokenService } from "../../service/jwt/jwtToken.service.js";
import { ScheduleService } from "../../service/schedule/schedule.service.js";
import { ScheduleCreateDTO, ScheduleQueryDTO, ScheduleUpdateDTO } from "../../domain/dto/schedule.dto.js";
import { ApiResponse } from "../../common/dto/api-response.dto.js";

@Controller("schedules")
export class ScheduleController {
  constructor(
    private readonly scheduleService: ScheduleService,
    private readonly jwtTokenService: JwtTokenService,
  ) {}

  private async getMemberIdFromRequest(req: AuthRequest): Promise<number> {
    const accessToken = req.cookies ? req.cookies.accessToken : undefined;
    if (!accessToken) {
      throw new UnauthorizedException("로그인이 필요합니다.");
    }
    const payload = await this.jwtTokenService.verifyAndExtractPayload(accessToken);
    return payload.id;
  }

  // GET http://localhost:10000/schedules?year=2026&month=12&category=학사
  @ApiOperation({ summary: "학사일정 목록 조회" })
  @ApiQuery({ name: "year", required: false, example: 2026 })
  @ApiQuery({ name: "month", required: false, example: 12 })
  @ApiQuery({ name: "category", required: false, example: "학사" })
  @Get()
  async getSchedules(@Query() query: ScheduleQueryDTO) {
    const result = await this.scheduleService.getSchedules(query);
    return new ApiResponse(true, "학사일정 목록 조회 성공", result);
  }

  // GET http://localhost:10000/schedules/:id
  @ApiOperation({ summary: "학사일정 상세 조회" })
  @Get(":id")
  async getScheduleDetail(@Param("id", ParseIntPipe) id: number) {
    const detail = await this.scheduleService.getScheduleDetail(id);
    return new ApiResponse(true, "학사일정 상세 조회 성공", detail);
  }

  // POST http://localhost:10000/schedules
  @ApiOperation({ summary: "학사일정 등록" })
  @Post()
  async createSchedule(
    @Req() req: AuthRequest,
    @Body() dto: ScheduleCreateDTO,
  ) {
    const memberId = await this.getMemberIdFromRequest(req);
    const created = await this.scheduleService.createSchedule(memberId, dto);
    return new ApiResponse(true, "학사일정이 등록되었습니다.", created);
  }

  // PUT http://localhost:10000/schedules/:id
  @ApiOperation({ summary: "학사일정 수정" })
  @Put(":id")
  async updateSchedule(
    @Req() req: AuthRequest,
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: ScheduleUpdateDTO,
  ) {
    const memberId = await this.getMemberIdFromRequest(req);
    const updated = await this.scheduleService.updateSchedule(id, memberId, dto);
    return new ApiResponse(true, "학사일정이 수정되었습니다.", updated);
  }

  // DELETE http://localhost:10000/schedules/:id
  @ApiOperation({ summary: "학사일정 삭제" })
  @Delete(":id")
  async deleteSchedule(
    @Req() req: AuthRequest,
    @Param("id", ParseIntPipe) id: number,
  ) {
    const memberId = await this.getMemberIdFromRequest(req);
    await this.scheduleService.deleteSchedule(id, memberId);
    return new ApiResponse(true, "학사일정이 삭제되었습니다.", null);
  }
}