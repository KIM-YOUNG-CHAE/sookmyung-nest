import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule as NestJwtModule } from "@nestjs/jwt"
import { JwtTokenService } from "../../service/jwt/jwtToken.service.js";

@Global()
@Module({
    imports: [
        NestJwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>("JWT_SECRET")
            })
        })
    ],
    providers: [JwtTokenService],
    exports: [NestJwtModule, JwtTokenService]
})
export class JwtTokenModule{;}