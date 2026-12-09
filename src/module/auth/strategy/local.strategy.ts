import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport"
import { Strategy } from "passport-local" 
import { AuthService } from "../../../service/auth/auth.service.js";
import { MemberRepository } from "../../../repository/member/member.repository.js";
import { AuthProvider } from "@prisma/client";
import MemberException from "../../../exception/member.exception.js";
import { JwtPayload } from "../../../type/auth.type.js";

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, "local"){
    constructor(
        private readonly authService: AuthService,
        private readonly memberRepository:MemberRepository
    ){
        super({
            usernameField:"memberEmail",
            passwordField:"memberPassword"
        })
    }
    async validate(loginMemberEmail:string, loginMemberPassword:string):Promise<JwtPayload>{
        const foundMember = await this.memberRepository.findMemberByEmailAndProvider(loginMemberEmail, AuthProvider.LOCAL)
        if(!foundMember) throw new MemberException("회원을 찾을 수 없습니다")
        const memberPassword = foundMember.socials.find(({memberProvider}) => memberProvider === "LOCAL")?.memberPassword
            
        const isMatch = await this.authService.comparePassword(loginMemberPassword, memberPassword!)
        if(!isMatch) throw new MemberException("비밀번호가 일치하지 않습니다")

        // 최소한의 필수 정보 = payload
        const jwtPayload:JwtPayload = {
            id: foundMember.id,
            memberEmail:foundMember.memberEmail,
            memberProvider:AuthProvider.LOCAL
        }

        return jwtPayload


    }

}