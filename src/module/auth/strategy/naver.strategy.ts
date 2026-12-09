import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-naver-v2"
import { OauthLoginDTO } from "../../../domain/dto/auth.dto.js";
import { AuthProvider } from "@prisma/client";

@Injectable()
export class NaverStrategy extends PassportStrategy(Strategy, "naver") {

    constructor(
        private readonly configService: ConfigService
    ){
        super({
            clientID: configService.get<string>("NAVER_CLIENT_ID")!,
            clientSecret: configService.get<string>("NAVER_CLIENT_SECRET")!,
            callbackURL: configService.get<string>("NAVER_CALLBACK_URL")!
        })
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: any){
        const oAuthLoginDTO: OauthLoginDTO = {
            memberEmail: profile.email,
            memberName: profile.name,
            memberProvider: AuthProvider.NAVER,
            memberProviderId: profile.id
        }

        done(null, oAuthLoginDTO)        
    }
}