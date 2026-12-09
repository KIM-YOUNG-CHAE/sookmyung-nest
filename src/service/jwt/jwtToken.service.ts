import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt"
import { RedisService } from "../redis/redis.service.js";
import { JwtPayload } from "../../type/auth.type.js";

@Injectable()
export class JwtTokenService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly redisService: RedisService
    ) { ; }

    // AccessToken(1~3분)
    // 1d: 1일
    // 1h: 1시간
    // 1m: 1분
    // 1s: 1초
    async generateAccessToken(payload: JwtPayload): Promise<string> {
        const accessToken = await this.jwtService.signAsync({
            id: payload.id,
            email: payload.memberEmail,
            provider: payload.memberProvider
        },
            {
                // 발급한 사람
                issuer: "youngchae",
                expiresIn: "20m"
            })
        return accessToken
    }


    async generateRefreshToken(payload: JwtPayload): Promise<string> {
        const refreshToken = await this.jwtService.signAsync({
            id: payload.id,
            email: payload.memberEmail,
            provider: payload.memberProvider
        },
            {
                // 발급한 사람
                issuer: "youngchae",
                expiresIn: "7d"
            })

        const ttl = 60 * 60 * 24 * 7
        await this.redisService.setRefreshToken(payload, refreshToken, ttl)
        return refreshToken
    }

    // 토큰 자체 유효성 검증
    // token -> payload
    async verifyAndExtractPayload(token: string) {
    try {
        return await this.jwtService.verifyAsync(token, { issuer: "youngchae" });
    } catch (error) {
        console.error("JWT 검증 실패 원인:", error);
        throw new UnauthorizedException("유효하지 않은 토큰입니다., verifyAndExtractPayload ");
    }
}

    // Redis에 저장된 토큰과 동일한지 확인
    async validateRefreshToken(refreshToken: string) {
        const payload = await this.verifyAndExtractPayload(refreshToken)
        const storedToken = await this.redisService.getRefreshToken(payload)
        if (!storedToken || storedToken !== refreshToken) {
            throw new UnauthorizedException("Refresh Token이 유효하지 않습니다.")
        }
        return payload
    }

    // Redis에 저장된 토큰을 삭제 코드
    async deleteRefreshToken(refreshToken: string) {
        try {
            const payload = await this.verifyAndExtractPayload(refreshToken)
            await this.redisService.deleteRefreshToken(payload)
            return true
        } catch (error) {
            return false
        }
    }


    // 토큰의 만료시간 확인
    async getTokenExpiresIn(token: string) {
        const payload = await this.verifyAndExtractPayload(token)
        if (!payload.exp) {
            throw new UnauthorizedException("토큰 만료 정보를 확인할 수 없습니다")
        }

        const now = Math.floor(Date.now() / 1000)
        return payload.exp - now; // second 남은초
    }

}