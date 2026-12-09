import { Module } from "@nestjs/common";
import { PrismaService } from "../../service/prisma/prisma.service.js";

@Module({
    imports:[],
    controllers:[],
    providers:[PrismaService],
    exports:[PrismaService],
})

export class PrismaModule{;}