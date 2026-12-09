import { Injectable, UnauthorizedException } from "@nestjs/common";
import bcrypt from "bcrypt"
import { JwtPayload } from "../../type/auth.type.js";
import { JwtTokenService } from "../jwt/jwtToken.service.js";
import { OauthLoginDTO, TokenDTO } from "../../domain/dto/auth.dto.js";
import { MemberResponse } from "../../domain/response/member.response.js";
import { MemberRepository } from "../../repository/member/member.repository.js";
import MemberException from "../../exception/member.exception.js";
import { AuthProvider } from "@prisma/client";
import { MemberCreateDTO } from "../../domain/dto/member.dto.js";

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtTokenService: JwtTokenService,
        private readonly memberRepository: MemberRepository

    ) { ; }

    private readonly saltRound = 10

    async hashPassword(password: string) {
        return bcrypt.hash(password, this.saltRound)
    }

    async comparePassword(password: string, hashPassword: string) {
        return bcrypt.compare(password, hashPassword)
    }

    // 로그인
    async login(payload: JwtPayload): Promise<TokenDTO> {
        const accessToken = await this.jwtTokenService.generateAccessToken(payload)
        const refreshToken = await this.jwtTokenService.generateRefreshToken(payload)

        return {
            accessToken: accessToken,
            refreshToken: refreshToken
        }
    }

    // 로그아웃
    async logout(refreshToken: string) {
        return await this.jwtTokenService.deleteRefreshToken(refreshToken)
    }


    async me(accessToken: string): Promise<MemberResponse> {
        if (!accessToken) throw new UnauthorizedException();
        const payload = await this.jwtTokenService.verifyAndExtractPayload(accessToken)
        const foundMember = await this.memberRepository.findMemberById(payload.id)
        if (!foundMember) throw new MemberException("회원을 찾을 수 없습니다")
        const member = {
            ...foundMember,
            socials: foundMember?.socials.map(({ memberPassword, ...rest }) => rest)
        }
        return member
    }

    // refresh 서비스
    async refresh(refreshToken:string):Promise<TokenDTO>{
        const payload = await this.jwtTokenService.validateRefreshToken(refreshToken)
        // 새로운 accessToken 발급
        const newAccessToken = await this.jwtTokenService.generateAccessToken(payload)
        return{
            accessToken:newAccessToken,
            refreshToken:refreshToken
        }

    }


    
    // 소설 로그인
    async socialLogin({
        memberEmail, memberProvider, memberName, memberProviderId
    }: OauthLoginDTO){
        // 1. 멤버를 조회
        const foundSocialMember = await this.memberRepository.findMemberByEmailAndProvider(memberEmail, memberProvider)
        const foundLocalMember = await this.memberRepository.findMemberByEmailAndProvider(memberEmail, AuthProvider.LOCAL)

        // 2. 이미 가입된 회원이란 토큰 발급 후 로그인
        if(foundSocialMember){
            const payload: JwtPayload = {
                id: foundSocialMember.id,
                memberEmail: memberEmail,
                memberProvider: memberProvider
            }

            const accessToken = await this.jwtTokenService.generateAccessToken(payload);
            const refreshToken = await this.jwtTokenService.generateRefreshToken(payload);

            return {
                status: "LOGIN",
                accessToken: accessToken,
                refreshToken: refreshToken
            }
        }
        
        if(foundLocalMember){
            // 연동 유도
            // 계정은 병합 로그인 된 상태에서 처리
            return {
                status: "NEED_LINK",
                memberProvider: AuthProvider.LOCAL
            }
        }

        // 둘 다 없으면 최초 소셜 로그인 -> 회원 가입 후 로그인 
        const newMember: MemberCreateDTO = {
            memberEmail: memberEmail,
            memberName: memberName ?? "소설회원",
            memberPhone: "010-1234-1234",
            memberProvider: memberProvider,
            memberProviderId: memberProviderId,
        }

        // 회원가입 후
        const newInsertedMember = await this.memberRepository.save(newMember)
        
        // 로그인
        const payload: JwtPayload = {
            id: newInsertedMember.id,
            memberEmail: memberEmail,
            memberProvider: memberProvider
        }
        const accessToken = await this.jwtTokenService.generateAccessToken(payload);
        const refreshToken = await this.jwtTokenService.generateRefreshToken(payload);

        return {
            status: "JOIN",
            accessToken: accessToken,
            refreshToken: refreshToken
        }
    }



}