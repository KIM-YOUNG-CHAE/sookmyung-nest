import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { RedisClientType } from "@redis/client";
import { JwtPayload } from "../../type/auth.type.js";

@Injectable()
export class RedisService {
    
    private readonly BLACKLIST_PREFIX: string;
    private readonly REFRESH_PREFIX: string;

    constructor(
        @Inject("REDIS_CLIENT")
        private readonly redisClient: RedisClientType,
        // .env
        private readonly configService: ConfigService
    ){
        this.BLACKLIST_PREFIX = this.configService.get<string>("BLACKLIST_PREFIX", "blacklist:");
        this.REFRESH_PREFIX = this.configService.get<string>("REFRESH_PREFIX", "refresh:");
    }

    // 1. Redis에 RefreshToken 저장
    // 실무의 key는 콜론체이닝(:)으로 저장
    // ttl: 만료시간
    async setRefreshToken(payload: JwtPayload, token: string, ttl: number){
        // refresh:1
        const key = `${this.REFRESH_PREFIX}${payload.id}`
        await this.redisClient.set(key, token, { EX: ttl })
    }

    // 2. Redis에 저장된 RefreshToken이 유효한지 확인
    async getRefreshToken(payload: JwtPayload){
        const key = `${this.REFRESH_PREFIX}${payload.id}`
        return await this.redisClient.get(key)
    }

    // 3. Redis에 블랙리스트 등록(JWT 토큰을 key로 저장)
    async addToBlacklist(token: string, ttl: number){
        const key = `${this.BLACKLIST_PREFIX}${token}`
        await this.redisClient.set(key, "true", {EX: ttl})
    }

    // 4. Redis에 블랙리스트 토큰인지 확인
    async isBlacklisted(token: string){
        const key = `${this.BLACKLIST_PREFIX}${token}`
        const result = await this.redisClient.get(key);
        return result === "true"
    }

    // 5. Redis에 RefreshToken 무효화
    async deleteRefreshToken(payload: JwtPayload){
         const key = `${this.REFRESH_PREFIX}${payload.id}`
         await this.redisClient.del(key)
    }

}