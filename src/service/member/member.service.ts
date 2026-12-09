import { Injectable } from "@nestjs/common";
import { MemberRepository } from "../../repository/member/member.repository.js";
import { MemberCreateDTO, MemberUpdateDTO } from "../../domain/dto/member.dto.js";
import MemberException from "../../exception/member.exception.js";
import { AuthService } from "../auth/auth.service.js";
import { AuthProvider } from "@prisma/client";
import { PaginatedResult } from "../../common/dto/pagination.dto.js";
import { MemberResponse } from "../../domain/response/member.response.js";


// 규칙
// - 서비스의 이름만 보고 어떤 역할인지 알 수 있어야 한다.

// 서비스 계층의 역할
// 1. 예외 처리(Custom Exception)
// 2. 비즈니스 로직 구현
// 3. 트랜잭션 관리(Transcation Handler)


@Injectable()
export class MemberService {
    constructor(
        private readonly memberRepository: MemberRepository,
        private readonly authService: AuthService,
    ) { ; }

    async join(member: MemberCreateDTO) {
        // 이메일 중복 검사
        const existsMember = await this.memberRepository.checkMemberEmailExists(member.memberEmail)
        if (existsMember) {
            throw new MemberException("이미 존재하는 회원입니다.")
        }

        let hashedPassword = null;
        if (member.memberPassword && member.memberProvider === AuthProvider.LOCAL) {
            hashedPassword = await this.authService.hashPassword(member.memberPassword)
        }
        await this.memberRepository.save({ ...member, memberPassword: hashedPassword! })
    }


    // 회원 전체 조회
    async getMembers(page: number, perPage: number) {
        const paginatedResult = await this.memberRepository.findMembers(page, perPage)

        // 민감한 정보 제거
        const transformedData = paginatedResult.data.map((member) => ({
            ...member,
            socials: member.socials.map(({ memberPassword, ...rest }) => rest)
        }))

        const { page: currPage, perPage: currPerPage, totalPages, totalCount } = paginatedResult.pagination

        return new PaginatedResult(
            transformedData,
            currPage,
            currPerPage,
            totalPages,
            totalCount
        )
    }

    // 회원 단일 조회(id)
    async getMemberById(id: number): Promise<MemberResponse> {
        const foundMember = await this.memberRepository.findMemberById(id)
        if (!foundMember) throw new MemberException("회원을 찾을 수 없습니다")
        const member = {
            ...foundMember,
            socials: foundMember?.socials.map(({ memberPassword, ...rest }) => rest)
        }
        return member
    }

    // 회원 단일 조회(memberEmail, memberProvider)
    async getMemberByEmailAndProvider(memberEmail: string, memberProvider: AuthProvider): Promise<MemberResponse> {
        const foundMember = await this.memberRepository.findMemberByEmailAndProvider(memberEmail, memberProvider)
        if (!foundMember) throw new MemberException("회원을 찾을 수 없습니다")
        const member = {
            ...foundMember,
            socials: foundMember?.socials.map(({ memberPassword, ...rest }) => rest)
        }
        return member
    }

    // 회원 수정
    async updateMember(id: number, memberUpdateDTO: MemberUpdateDTO): Promise<MemberResponse> {
        const foundMember = await this.memberRepository.findMemberById(id);
        if (!foundMember) throw new MemberException("수정할 회원을 찾을 수 없습니다.")
        const updatedMember = await this.memberRepository.update(id, memberUpdateDTO);
        const member = {
            ...updatedMember,
            socials: updatedMember.socials.map(({ memberPassword, ...rest }) => rest),
        }
        return member
    }

    // 회원 삭제
    async deleteMember(id: number) {
        const foundMember = await this.memberRepository.findMemberById(id)
        if (!foundMember) throw new MemberException("삭제할 회원을 찾을 수 없습니다")
        await this.memberRepository.delete(id)
        return true
    }
}


















