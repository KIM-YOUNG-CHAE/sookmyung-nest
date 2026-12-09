import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query, UploadedFile, UseInterceptors } from "@nestjs/common";
import { MemberService } from "../../service/member/member.service.js";
import { MemberCreateDTO, MemberUpdateDTO, MulterFile } from "../../domain/dto/member.dto.js";
import { ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiQuery } from "@nestjs/swagger";
import { AuthProvider } from "@prisma/client";
import { ApiResponse } from "../../common/dto/api-response.dto.js";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller("members")
export class MemberController {
    constructor(
        private readonly memberService: MemberService
    ) { ; }

    // 회원 추가
    @ApiOperation({ summary: "회원 가입 서비스" }) // swagger
    @HttpCode(201)
    @Post("join")
    async join(@Body() member: MemberCreateDTO) {

        // Provider는 컨트롤러에서 담당
        await this.memberService.join({ ...member, memberProvider: AuthProvider.LOCAL })
        return new ApiResponse(true, "회원가입이 완료되었습니다")
    }

    // 회원 전체 조회
    @ApiOperation({ summary: "회원 전체 목록 조회" }) // swagger
    @ApiQuery({ name: "page", required: true, example: 1, description: "페이지 번호" })
    @ApiQuery({ name: "perPage", required: true, example: 10, description: "한 페이지당 개수" })
    @HttpCode(200)
    @Get()
    async getMembers(
        @Query("page", ParseIntPipe) page: number,
        @Query("perPage", ParseIntPipe) perPage: number,
    ) {
        const paginationResult = await this.memberService.getMembers(page, perPage)
        return new ApiResponse(true, "회원 전체 목록 조회가 완료되었습니다.", paginationResult)
    }

    // 회원 단일 조회 (id)
    @ApiOperation({ summary: "회원 조회 (id)" }) // swagger
    @ApiParam({ name: "id", description: "조회할 회원의 id", type: Number, example: 1, required:true})
    @HttpCode(200)
    @Get(":id")
    async getMemberById(
        @Param("id", ParseIntPipe) id: number
    ) {
        const member = await this.memberService.getMemberById(id);
        return new ApiResponse(true, "회원 조회가 완료되었습니다", member)
    }

    // 회원 단일 조회 (email, provider)
    @ApiOperation({ summary: "회원 조회 (email, provider)" }) // swagger
    @ApiQuery({ name: "memberEmail", required: true, example: "test123@gmail.com", description: "회원 이메일" })
    @ApiQuery({ name: "memberProvider", required: true, example: "LOCAL", description: "소셜 제공자" })
    @HttpCode(200)
    @Get("/social/lookup")
    async getMemberByEmailAndProvider(
        @Query("memberEmail") memberEmail: string,
        @Query("memberProvider") memberProvider: AuthProvider
    ) {
        // 컨트롤러가 Provider 담당
        const member = await this.memberService.getMemberByEmailAndProvider(memberEmail, memberProvider);
        return new ApiResponse(true, "회원 조회가 완료되었습니다", member)
    }

    // 회원 수정
    @ApiOperation({ summary: "회원 정보 수정" })
    @ApiParam({ name: "id", description: "수정할 회원의 id", type: Number, example: 1, required: true })
    @HttpCode(200)
    @Put(":id")
    async updateMember(
        @Param("id", ParseIntPipe) id: number,
        @Body() memberUpdateDTO: MemberUpdateDTO
    ): Promise<ApiResponse> {
        const updatedMember = await this.memberService.updateMember(id, memberUpdateDTO)
        return new ApiResponse(true, "회원 정보가 성공적으로 수정되었습니다", updatedMember)
    }

    // 회원 삭제
    @ApiOperation({ summary: "회원 탈퇴(삭제)" }) // swagger
    @ApiParam({ name: "id", description: "탈퇴할 회원의 id", type: Number, example: 1, required:true})
    @HttpCode(200)
    @Delete(":id")
    async deleteMember(
        @Param("id", ParseIntPipe) id:number
    ){
        const isDelete = await this.memberService.deleteMember(id)
        let message = isDelete ? "회원이 성공적으로 탈퇴되었습니다" : "회원 탈퇴 할 수 없습니다"
        return new ApiResponse(isDelete, message)
    }

}