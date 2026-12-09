import { forwardRef, Module } from "@nestjs/common";
import { MemberModule } from "../member/member.module.js";
import { AuthService } from "../../service/auth/auth.service.js";
import { PassportModule } from "@nestjs/passport";
import { LocalStrategy } from "./strategy/local.strategy.js";
import { AuthController } from "../../controller/auth/auth.controller.js";
import { JwtTokenModule } from "../jwt/jwt.module.js";
import { GoogleStrategy } from "./strategy/google.strategy.js";
import { KakaoStrategy } from "./strategy/kakao.strategy.js";
import { NaverStrategy } from "./strategy/naver.strategy.js";

@Module({
    imports:[
        forwardRef(() => MemberModule), // forwardRef = 순환 참조 방지
        PassportModule.register({session:false}),
        JwtTokenModule,
    ],
    providers:[
        AuthService,
        LocalStrategy,
        GoogleStrategy,
        KakaoStrategy,
        NaverStrategy
    ],
    controllers:[AuthController],
    exports:[AuthService],
})

export class AuthModule{;}