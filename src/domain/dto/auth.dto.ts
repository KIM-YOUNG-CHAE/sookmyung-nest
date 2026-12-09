import { ApiProperty } from "@nestjs/swagger";
import { AuthProvider } from "@prisma/client";
import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";

// 로그인 응답토큰?
// 재발급 응답토큰?
// 내부 서비스 전용?
// 코드를 보고 의미가 흐려지지 않게 설계

// 내부 응답
// export class TokenResponseDTO {
//     @ApiProperty({example: "testtokentesttokentesttokentesttokentesttoken"})
//     @IsString()
//     accessToken: string;

//     @ApiProperty({example: "testtokentesttokentesttokentesttokentesttoken"})
//     @IsString()
//     refreshToken: string;
// }

// 로그인 응답
// export class LoginResponseDTO {
//     @ApiProperty({example: "testtokentesttokentesttokentesttokentesttoken"})
//     @IsString()
//     accessToken: string;
// }

// 재발급 응답
// export class AccessTokenResponseDTO {
//     @ApiProperty({example: "testtokentesttokentesttokentesttokentesttoken"})
//     @IsString()
//     accessToken: string;
// }


export class TokenDTO {
    @ApiProperty({ example: "testtokentesttokentesttokentesttokentesttoken" })
    @IsString()
    accessToken: string;

    @ApiProperty({ example: "testtokentesttokentesttokentesttokentesttoken" })
    @IsString()
    refreshToken: string;
}

export class OauthLoginDTO {
    @ApiProperty({ example: "test123@gmail.com", description: "회원 이메일" })
    @IsString()
    memberEmail: string;

    @ApiProperty({ example: "홍길동", description: "회원 이름" })
    @IsString()
    memberName: string;

    @ApiProperty({ example: "LOCAL", description: "회원 프로바이더" })
    @IsEnum(AuthProvider)
    memberProvider: AuthProvider;

    @ApiProperty({ example: "ABXE1234ASW132", description: "회원 프로바이더 아이디" })
    @IsString() @IsOptional()
    memberProviderId?: string;
}