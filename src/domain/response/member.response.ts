import { ApiProperty } from "@nestjs/swagger";
import { AuthProvider } from "@prisma/client";
import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";


export class SocialResponse{
    @ApiProperty({ example: 1, description: "소셜 계정 ID" })
    @IsNumber()
    id: number;

    @ApiProperty({ example: "LOCAL", description: "소셜 로그인 제공자", enum:AuthProvider})
    @IsEnum(AuthProvider)
    memberProvider:AuthProvider

    @ApiProperty({ example: "ABCDEWA123AW", description: "소셜 제공자 고유 ID", required:false })
    @IsString() @IsOptional()
    memberProviderId?:string | null
}

export class MemberResponse {
    @ApiProperty({ example: 1, description: "아이디" })
    @IsNumber()
    id: number;
    
    @ApiProperty({example: "test123@gmail.com", description: "회원 이메일"})
    @IsString()
    memberEmail: string;

    @ApiProperty({ example: "김영채", description: "회원이름" })
    @IsString()
    memberName: string;

    @ApiProperty({ example: 30, description: "회원 나이" })
    @IsNumber() @IsOptional()
    memberAge?: number | null

    @ApiProperty({ example: "01012345678", description: "회원 전화번호" })
    @IsString() @IsOptional()
    memberPhone?: string | null

    @ApiProperty({
        type:[SocialResponse],
        description:"회원 소셜 계정 목록"
    })
    socials:SocialResponse[];
}