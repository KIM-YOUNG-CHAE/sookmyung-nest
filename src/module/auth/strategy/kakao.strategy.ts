import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-kakao"
import { OauthLoginDTO } from "../../../domain/dto/auth.dto.js";
import { AuthProvider } from "@prisma/client";

@Injectable()
export class KakaoStrategy extends PassportStrategy(Strategy, "kakao") {

    constructor(
        private readonly configService: ConfigService
    ) {
        const rawCallbackUrl = configService.get<string>("KAKAO_CALLBACK_URL");
        const callbackURL = (rawCallbackUrl ? rawCallbackUrl : "").replace(/"/g, "").trim();

        super({
            clientID: configService.get<string>("KAKAO_REST_API_KEY")!,
            clientSecret: configService.get<string>("KAKAO_CLIENT_SECRET")!,
            callbackURL
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: any) {
        const oAuthLoginDTO: OauthLoginDTO = {
            memberEmail: profile._json.kakao_account.email,
            memberName: profile.username,
            memberProvider: AuthProvider.KAKAO,
            memberProviderId: String(profile.id)
        }

        done(null, oAuthLoginDTO)
    }
}