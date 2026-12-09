import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config"
import { PrismaModule } from "../prisma/prisma.module.js";
import { JwtModule } from "@nestjs/jwt";
import { RedisModule } from "../redis/redis.module.js";
import { S3Module } from "../s3/s3.module.js";

@Global()
@Module({
    imports:[
        ConfigModule.forRoot({isGlobal:true, envFilePath:".env"}),
        PrismaModule,
        JwtModule,
        RedisModule,
        S3Module,
    ],
    exports:[
        PrismaModule,
        JwtModule,
        RedisModule,
        S3Module,
    ],
})

export class CoreModule{;}