import { Module } from "@nestjs/common";
import { S3Service } from "../../service/s3/s3.service.js";


@Module({
    providers: [S3Service],
    exports: [S3Service],
})

export class S3Module { ; }