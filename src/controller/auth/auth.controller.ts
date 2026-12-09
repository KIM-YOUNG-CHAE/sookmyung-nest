import { Controller, Get, Post, Req, Res, UnauthorizedException, UseGuards } from "@nestjs/common";
import { LocalAuthGuard } from "../../module/auth/guard/local-auth.guard.js";
import type { AuthRequest, AuthSocialRequest, JwtPayload } from "../../type/auth.type.js";
import { AuthService } from "../../service/auth/auth.service.js";
import { OauthLoginDTO, TokenDTO } from "../../domain/dto/auth.dto.js";
import type { Response } from "express";
import { ApiResponse } from "../../common/dto/api-response.dto.js";
import { ApiOperation } from "@nestjs/swagger";
import { get } from "http";
import { GoogleAuthGuard } from "../../module/auth/guard/google-auth.guard.js";
import { KakaoAuthGuard } from "../../module/auth/guard/kakao-auth-guard.js";
import { NaverAuthGuard } from "../../module/auth/guard/naver-auth.guard.js";

@Controller("auth")
export class AuthController {

    constructor(
        private readonly authService: AuthService
    ) { ; }

    // http://localhost:10000/auth/login
    @ApiOperation({ summary: "로그인" }) 
    @Post("login")
    @UseGuards(LocalAuthGuard) // 요청을 가로챔
    async login(
        @Req() req: AuthRequest,
        @Res({ passthrough: true }) res: Response
    ) {
        console.log("controller", req.user)
        const payload: JwtPayload = req.user
        // accessToken(프론트 담당) - localStorage, refreshToken(백엔드 담당)
        const { accessToken, refreshToken }: TokenDTO = await this.authService.login(payload)

        res.cookie("accessToken", accessToken, {
            httpOnly: true, // js에서는 접근 불가
            path: "/",
            sameSite: "lax"
        })

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true, // js에서는 접근 불가
            path: "/",
            sameSite: "lax"
        })

        return new ApiResponse(true, "로그인 성공하였습니다.")
    }

    @ApiOperation({ summary: "로그아웃" })
    @Post("logout")
    async logout(
        @Req() req: AuthRequest,
        @Res({ passthrough: true }) res: Response
    ) {
        const refreshToken = req.cookies["refreshToken"]
        await this.authService.logout(refreshToken)
        res.clearCookie("accessToken", {
            httpOnly: true,
            path: "/",
            sameSite: "lax"
        })
        res.clearCookie("refreshToken", {
            httpOnly: true,
            path: "/",
            sameSite: "lax"
        })
        return new ApiResponse(true, "로그아웃이 완료되었습니다")
    }

    // AccessToken -> 유저 정보 반환
    @ApiOperation({ summary: "AccessToken으로 유저 정보 반환" })
    @Get("me")
    async me(@Req() req: AuthRequest) {
        const { accessToken } = req.cookies
        const foundMember = await this.authService.me(accessToken)
        return new ApiResponse(true, "회원 조회 성공하였습니다", foundMember)
    }


    // refreshToken으로 새로운 accessToken 발급
    @Post("refresh")
    async refresh(
        @Req() req: AuthRequest,
        @Res({ passthrough: true }) res: Response
    ) {
        const { refreshToken } = req.cookies
        if (!refreshToken) throw new UnauthorizedException("Refresh Token이 없습니다.")

        // refresh 검증
        const { accessToken } = await this.authService.refresh(refreshToken)

        // 새로운 refresh토큰만 화면으로 보낸다
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            path: "/",
            sameSite: "lax"
        })

        return new ApiResponse(true, "새로운 Access Token 발급 완료")

    }

    // /auth/google
    @Get("google")
    @UseGuards(GoogleAuthGuard)
    async googleLogin(){;}

    // /auth/google/callback
    @Get("google/callback")
    @UseGuards(GoogleAuthGuard)
    async googleAuthRedirect(
        @Req() req: AuthSocialRequest,
        @Res({passthrough: true}) res: Response
    ){
        const oauthLoginDTO: OauthLoginDTO = req.user

        const {status, ...tokenDTO} = await this.authService.socialLogin(oauthLoginDTO)
        if(status === "JOIN" || status === "LOGIN"){
            const {accessToken, refreshToken} = tokenDTO
            res.cookie("accessToken", accessToken, {
                httpOnly: true, // js에서는 접근 불가
                path: "/",
                sameSite: "lax"
            })

            res.cookie("refreshToken", refreshToken, {
                httpOnly: true, // js에서는 접근 불가
                path: "/",
                sameSite: "lax"
            })

            return res.redirect("http://kyc-sookmyung.duckdns.org/")
        }

        return res.redirect("http://kyc-sookmyung.duckdns.org/auth/merge")
    }

    // 카카오 로그인
    // /auth/kakao
    @Get("kakao")
    @UseGuards(KakaoAuthGuard)
    async kakaoLogin(){;}


    @Get("kakao/callback")
    @UseGuards(KakaoAuthGuard)
    async kakaoAuthRedirect(
        @Req() req: AuthSocialRequest,
        @Res({passthrough: true}) res: Response
    ){
        const oauthLoginDTO: OauthLoginDTO = req.user

        const {status, ...tokenDTO} = await this.authService.socialLogin(oauthLoginDTO)
        if(status === "JOIN" || status === "LOGIN"){
            const {accessToken, refreshToken} = tokenDTO
            res.cookie("accessToken", accessToken, {
                httpOnly: true, // js에서는 접근 불가
                path: "/",
                sameSite: "lax"
            })

            res.cookie("refreshToken", refreshToken, {
                httpOnly: true, // js에서는 접근 불가
                path: "/",
                sameSite: "lax"
            })

            return res.redirect("http://kyc-sookmyung.duckdns.org/")
        }

        return res.redirect("http://kyc-sookmyung.duckdns.org/auth/merge")
    }

    
    // 네이버 로그인
    // /auth/naver
    @Get("naver")
    @UseGuards(NaverAuthGuard)
    async naverLogin(){;}

    @Get("naver/callback")
    @UseGuards(NaverAuthGuard)
    async naverAuthRedirect(
        @Req() req: AuthSocialRequest,
        @Res({passthrough: true}) res: Response
    ){
        const oauthLoginDTO: OauthLoginDTO = req.user

        const {status, ...tokenDTO} = await this.authService.socialLogin(oauthLoginDTO)
        if(status === "JOIN" || status === "LOGIN"){
            const {accessToken, refreshToken} = tokenDTO
            res.cookie("accessToken", accessToken, {
                httpOnly: true, // js에서는 접근 불가
                path: "/",
                sameSite: "lax"
            })

            res.cookie("refreshToken", refreshToken, {
                httpOnly: true, // js에서는 접근 불가
                path: "/",
                sameSite: "lax"
            })

            return res.redirect("http://kyc-sookmyung.duckdns.org/")
        }

        return res.redirect("http://kyc-sookmyung.duckdns.org/auth/merge")
    }









}