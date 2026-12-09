import { Module } from "@nestjs/common";
import { BoardController } from "../../controller/board/board.controller.js";
import { BoardService } from "../../service/board/board.service.js";
import { BoardRepository } from "../../repository/board/board.repository.js";
import { MemberModule } from "../member/member.module.js";
import { S3Module } from "../s3/s3.module.js";
import { S3Service } from "../../service/s3/s3.service.js";

@Module({
  imports: [MemberModule, S3Module],
  controllers: [BoardController],
  providers: [BoardRepository, BoardService, S3Service],
  exports: [BoardRepository, BoardService],
})
export class BoardModule { ; }