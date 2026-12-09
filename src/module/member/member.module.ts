import { forwardRef, Module } from "@nestjs/common";
import { MemberController } from "../../controller/member/member.controller.js";
import { MemberRepository } from "../../repository/member/member.repository.js";
import { MemberService } from "../../service/member/member.service.js";
import { AuthModule } from "../auth/auth.module.js";

@Module({
    imports:[
        forwardRef(() => AuthModule) // forwardRef = 순환 참조 방지
    ],
    controllers:[MemberController],
    providers:[MemberRepository, MemberService],
    exports:[MemberRepository, MemberService],
})

export class MemberModule{;}