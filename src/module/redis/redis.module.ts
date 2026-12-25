import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient } from "redis"
import { RedisService } from "../../service/redis/redis.service.js";

@Global()
@Module({
    providers: [
        {
            provide: "REDIS_CLIENT",
            useFactory: async (config: ConfigService) => {
                const client = createClient({
                    url: config.get("REDIS_URL"),
                    socket: {
                        reconnectStrategy: (retries) =>
                            retries > 10 ? new Error("Redis reconnect limit") : Math.min(retries * 100, 3000),
                    },
                });

                client.on("error", (err) => {
                    console.error("[Redis Client Error]", err);
                });

                await client.connect();
                return client;
            },
            inject: [ConfigService],
        },
        RedisService,
    ],
    exports: ["REDIS_CLIENT", RedisService],
})
export class RedisModule{;}