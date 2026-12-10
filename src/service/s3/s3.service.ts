import { Injectable, BadRequestException } from "@nestjs/common";
import {
    S3Client,
    PutObjectCommand,
    PutObjectCommandInput,
    DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { ConfigService } from "@nestjs/config";
import type { MulterFile } from "../../domain/dto/member.dto.js";
import dayjs from "dayjs";
import { extname, basename } from "path";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

@Injectable()
export class S3Service {
    private s3: S3Client;
    private readonly AWS_S3_BUCKET: string;
    private readonly AWS_REGION: string;

    constructor(private readonly configService: ConfigService) {
        const AWS_REGION = this.configService.get<string>("AWS_REGION")!;
        this.AWS_REGION = AWS_REGION;

        this.s3 = new S3Client({
            region: AWS_REGION,
            credentials: {
                accessKeyId: this.configService.get<string>("AWS_ACCESS_KEY_ID")!,
                secretAccessKey: this.configService.get<string>("AWS_SECRET_ACCESS_KEY")!,
            },
        });

        const bucket = this.configService.get<string>("AWS_S3_BUCKET");
        if (!bucket) {
            throw new Error("AWS_S3_BUCKET 환경변수가 설정되지 않았씁니다");
        }
        this.AWS_S3_BUCKET = bucket;
    }

    // 파일 업로드
    async uploadFile(file: MulterFile, folder: string) {
        if (!file) {
            throw new BadRequestException("업로드할 파일이 없습니다.");
        }

        const fileSize = typeof file.size === "number" ? file.size : file.buffer?.length;
        if (typeof fileSize === "number" && fileSize > MAX_FILE_SIZE) {
            throw new BadRequestException("파일 크기는 5MB 이하만 업로드할 수 있습니다.");
        }

        const fileExt = extname(file.originalname).toLowerCase(); // .jpg, .png 등 확장자명만때옴
        const isValidExt = ALLOWED_EXTENSIONS.has(fileExt);
        const isValidMime = ALLOWED_MIME_TYPES.has(file.mimetype);

        if (!isValidExt || !isValidMime) {
            throw new BadRequestException("jpg, jpeg, png, webp 이미지 파일만 업로드할 수 있습니다.");
        }

        const now = dayjs();
        const datePath = now.format("YYYY/MM/DD"); // 2026/11/03
        const nameWithoutExt = basename(file.originalname, fileExt); // 확장자명 앞에 진짜 이름만 떄옴 "test".png -> test만때옴
        const uniqueId = uuidv4();
        // 최종 파일 이름
        const baseFileName = `${uniqueId}_${nameWithoutExt}`;

        // S3 Key(경로 + 파일이름 + 확장자)
        const originalKey = `${folder}/${datePath}/${baseFileName}${fileExt}`;

        // 원본 업로드
        const originalUploadParams: PutObjectCommandInput = {
            Bucket: this.AWS_S3_BUCKET,
            Key: originalKey,
            Body: file.buffer,
            ContentType: file.mimetype,
        };

        await this.s3.send(new PutObjectCommand(originalUploadParams));
        const originalUrl = `https://${this.AWS_S3_BUCKET}.s3.${this.AWS_REGION}.amazonaws.com/${originalKey}`;

        let thumbnailUrl = "";
        const thumbnailKey = `${folder}/${datePath}/t_${baseFileName}${fileExt}`;

        try {
            // sharp : 이미지를 리사이징해주는 모듈
            const thumbnailBuffer = await sharp(file.buffer)
                .resize(500, 500, {
                    fit: sharp.fit.cover,
                })
                .toBuffer();

            const thumbnailUploadParams: PutObjectCommandInput = {
                Bucket: this.AWS_S3_BUCKET,
                Key: thumbnailKey,
                Body: thumbnailBuffer,
                ContentType: file.mimetype,
            };

            await this.s3.send(new PutObjectCommand(thumbnailUploadParams));
            thumbnailUrl = `https://${this.AWS_S3_BUCKET}.s3.${this.AWS_REGION}.amazonaws.com/${thumbnailKey}`;
        } catch (error) {
            console.log("썸네일 생성 중 에러:", error);
            thumbnailUrl = originalUrl;
        }

        return {
            originalUrl: originalUrl,
            thumbnailUrl: thumbnailUrl,
        };
    }
    // S3 URL에서 객체 Key 추출
    private extractKeyFromUrl(url?: string | null): string | null {
        if (!url) return null;
        try {
            const parsed = new URL(url);
            const expectedHost = `${this.AWS_S3_BUCKET}.s3.${this.AWS_REGION}.amazonaws.com`;
            if (parsed.hostname !== expectedHost) {
                return null;
            }
            const key = decodeURIComponent(parsed.pathname.replace(/^\/+/, ""));
            return key ? key : null;
        } catch {
            return null;
        }
    }

    // 썸네일 키(t_파일명)라면 원본 키(파일명)도 함께 반환
    private getRelatedKeys(key: string): string[] {
        const parts = key.split("/");
        const fileName = parts[parts.length - 1];
        const keys = new Set<string>([key]);

        if (fileName && fileName.startsWith("t_")) {
            const originalFileName = fileName.replace(/^t_/, "");
            const originalParts = [...parts.slice(0, -1), originalFileName];
            const originalKey = originalParts.join("/");
            if (originalKey) {
                keys.add(originalKey);
            }
        }

        return Array.from(keys);
    }

    // URL로 S3 객체(썸네일 + 원본) 삭제
    async deleteFileByUrl(url?: string | null): Promise<void> {
        const key = this.extractKeyFromUrl(url);
        if (!key) return;

        const keysToDelete = this.getRelatedKeys(key);

        for (const targetKey of keysToDelete) {
            await this.s3.send(
                new DeleteObjectCommand({
                    Bucket: this.AWS_S3_BUCKET,
                    Key: targetKey,
                }),
            );
        }
    }
}