import { ApiProperty } from "@nestjs/swagger";
import { AuthProvider } from "@prisma/client";
import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator"

// 회원 등록
export class MemberCreateDTO{
    @ApiProperty({example:"test123@gmail.com", description:"회원 이메일"})
    @IsString()
    memberEmail:string;

    @ApiProperty({example:"김영채", description:"회원이름"})
    @IsString()
    memberName:string;

    @ApiProperty({example:30, description:"회원 나이"})
    @IsNumber() @IsOptional()
    memberAge?:number

    @ApiProperty({example:"01012345678", description:"회원 전화번호"})
    @IsString() @IsOptional()
    memberPhone?:string

    @ApiProperty({example:"LOCAL", description:"회원 프로바이더"})
    @IsEnum(AuthProvider)
    memberProvider:AuthProvider

    @ApiProperty({example:"ABXE1234ASW1234", description:"회원 프로바이더 아이디"})
    @IsString() @IsOptional()
    memberProviderId?:string;

    @ApiProperty({example:"test123!@#", description:"회원 비밀번호"})
    @IsString() @IsOptional()
    memberPassword?:string;
}

// 회원 수정
export class MemberUpdateDTO{
    @ApiProperty({example:"김영채", description:"회원이름"})
    @IsString() @IsOptional()
    memberName?:string;

    @ApiProperty({example:30, description:"회원 나이"})
    @IsNumber() @IsOptional()
    memberAge?:number

    @ApiProperty({example:"01012345678", description:"회원 전화번호"})
    @IsString() @IsOptional()
    memberPhone?:string
}


export type MulterFile = {
    fieldname: string;
    originalname: string;
    encoding: string;
    mimetype: string;
    size: number;
    destination: string;
    filename: string;
    path: string;
    buffer: Buffer;
}