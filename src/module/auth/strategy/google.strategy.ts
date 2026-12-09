import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, VerifyCallback } from "passport-google-oauth20"
import { OauthLoginDTO } from "../../../domain/dto/auth.dto.js";
import { AuthProvider } from "@prisma/client";

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, "google") {

    constructor(
        private readonly configService: ConfigService
    ) {
        const rawCallbackUrl = configService.get<string>("GOOGLE_CALLBACK_URL");
        const callbackURL = (rawCallbackUrl ? rawCallbackUrl : "").replace(/"/g, "").trim();

        super({
            clientID: configService.get<string>("GOOGLE_CLIENT_ID")!,
            clientSecret: configService.get<string>("GOOGLE_CLIENT_SECRET")!,
            callbackURL,
            scope: ["email", "profile"]
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: VerifyCallback) {
        const { name, emails } = profile;
        const socialMember: OauthLoginDTO = {
            memberEmail: emails[0].value,
            memberName: name.familyName + name.givenName,
            memberProvider: AuthProvider.GOOGLE,
            memberProviderId: profile.id
        }

        done(null, socialMember)
    }
}