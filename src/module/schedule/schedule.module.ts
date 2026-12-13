// src/module/schedule/schedule.module.ts
import { Module } from "@nestjs/common";
import { ScheduleController } from "../../controller/schedule/schedule.controller.js";
import { ScheduleService } from "../../service/schedule/schedule.service.js";
import { ScheduleRepository } from "../../repository/schedule/schedule.repository.js";
import { MemberModule } from "../member/member.module.js";

@Module({
  imports: [MemberModule],
  controllers: [ScheduleController],
  providers: [ScheduleRepository, ScheduleService],
  exports: [ScheduleRepository, ScheduleService],
})
export class ScheduleModule {}