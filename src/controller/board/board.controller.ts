import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Query,
    Req,
    UnauthorizedException,
    UploadedFile,
    UseInterceptors,
} from "@nestjs/common";
import { ApiBody, ApiConsumes, ApiOperation, ApiQuery } from "@nestjs/swagger";
import type { AuthRequest } from "../../type/auth.type.js";
import { JwtTokenService } from "../../service/jwt/jwtToken.service.js";
import { BoardService } from "../../service/board/board.service.js";
import { BoardCreateDTO, ScheduleCreateDTO, UpdateBoardDto } from "../../domain/dto/board.dto.js";
import { ApiResponse } from "../../common/dto/api-response.dto.js";
import { BoardType } from "@prisma/client";
import { S3Service } from "../../service/s3/s3.service.js";
import { FileInterceptor } from "@nestjs/platform-express";
import type { MulterFile } from "../../domain/dto/member.dto.js";

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_PER_PAGE = 50;
const ALLOWED_FOLDERS = new Set(["gallery", "news", "notice"]);

@Controller("boards")
export class BoardController {
    constructor(
        private readonly boardService: BoardService,
        private readonly jwtTokenService: JwtTokenService,
        private readonly s3Service: S3Service,
    ) { ; }

    // 쿠키의 accessToken으로 로그인한 memberId 추출
    private async getMemberIdFromRequest(req: AuthRequest): Promise<number> {
        const accessToken = req.cookies ? req.cookies.accessToken : undefined;
        if (!accessToken) {
            throw new UnauthorizedException("로그인이 필요합니다.");
        }
        const payload = await this.jwtTokenService.verifyAndExtractPayload(accessToken);
        return payload.id;
    }

    // POST http://localhost:10000/boards
    @ApiOperation({ summary: "게시글 작성" })
    @Post()
    async createBoard(
        @Req() req: AuthRequest,
        @Body() boardCreateDTO: BoardCreateDTO,
    ) {
        const memberId = await this.getMemberIdFromRequest(req);
        const created = await this.boardService.createBoard(memberId, boardCreateDTO);
        return new ApiResponse(true, "게시글이 등록되었습니다.", created);
    }

    // POST http://localhost:10000/boards/schedules
    @ApiOperation({ summary: "학사일정 작성" })
    @Post("schedules")
    async createSchedule(
        @Req() req: AuthRequest,
        @Body() scheduleCreateDTO: ScheduleCreateDTO,
    ) {
        const memberId = await this.getMemberIdFromRequest(req);
        const created = await this.boardService.createSchedule(memberId, scheduleCreateDTO);
        return new ApiResponse(true, "학사일정이 등록되었습니다.", created);
    }

    // 게시글 목록 조회
    @ApiOperation({ summary: "게시글 목록 조회" })
    @Get()
    async getBoards(
        @Query("boardType") boardType?: BoardType,
        @Query("page") page: string = "1",
        @Query("perPage") perPage: string = "10",
        @Query("searchType") searchType?: string,
        @Query("keyword") keyword?: string,
        @Query("category") category?: string,
    ) {
        const targetBoardType = boardType ? boardType : BoardType.NOTICE;
        const safePage = Number(page) > 0 ? Number(page) : 1;
        const rawPerPage = Number(perPage) > 0 ? Number(perPage) : 10;
        const safePerPage = rawPerPage > MAX_PER_PAGE ? MAX_PER_PAGE : rawPerPage;

        const result = await this.boardService.getBoards(
            targetBoardType,
            safePage,
            safePerPage,
            searchType,
            keyword,
            category,
        );
        return new ApiResponse(true, "게시글 목록 조회 성공", result);
    }

    // 게시글 단일 조회
    @ApiOperation({ summary: "게시글 상세 조회" })
    @Get(":id")
    async getBoardDetail(@Param("id", ParseIntPipe) id: number) {
        const board = await this.boardService.getBoardDetail(id);
        return new ApiResponse(true, "게시글 상세 조회 성공", board);
    }

    // 게시글 수정
    // PUT http://localhost:10000/boards/:id
    @ApiOperation({ summary: "게시글 수정" })
    @Put(":id")
    async updateBoard(
        @Req() req: AuthRequest,
        @Param("id", ParseIntPipe) id: number,
        @Body() updateBoardDto: UpdateBoardDto,
    ) {
        const memberId = await this.getMemberIdFromRequest(req);
        const updated = await this.boardService.updateBoard(id, memberId, updateBoardDto);
        return new ApiResponse(true, "게시글이 수정되었습니다.", updated);
    }

    // DELETE http://localhost:10000/boards/upload
    @ApiOperation({ summary: "게시글 업로드 이미지 삭제 (원본 + 썸네일)" })
    @Delete("upload")
    async deleteBoardImage(
        @Req() req: AuthRequest,
        @Body("url") url?: string,
    ) {
        await this.getMemberIdFromRequest(req);

        if (!url) {
            throw new BadRequestException("삭제할 이미지 URL이 필요합니다.");
        }

        await this.s3Service.deleteFileByUrl(url);
        return new ApiResponse(true, "이미지가 삭제되었습니다.", null);
    }

    // 게시글 삭제
    @ApiOperation({ summary: "게시글 삭제" })
    @Delete(":id")
    async deleteBoard(
        @Req() req: AuthRequest,
        @Param("id", ParseIntPipe) id: number,
    ) {
        const memberId = await this.getMemberIdFromRequest(req);
        await this.boardService.deleteBoard(id, memberId);
        return new ApiResponse(true, "게시글 삭제 성공", null);
    }

    // POST http://localhost:10000/boards/upload?folder=gallery
    @ApiOperation({ summary: "게시글 이미지 업로드 (원본 + 썸네일)" })
    @ApiConsumes("multipart/form-data")
    @ApiQuery({
        name: "folder",
        required: false,
        example: "gallery",
        description: "S3 저장 폴더명 (예: gallery, news, notice)",
    })
    @ApiBody({
        schema: {
            type: "object",
            properties: {
                file: {
                    type: "string",
                    format: "binary",
                    description: "업로드할 이미지 파일",
                },
            },
        },
    })
    @Post("upload")
    @UseInterceptors(
        FileInterceptor("file", {
            limits: { fileSize: MAX_UPLOAD_SIZE },
        }),
    )
    async uploadBoardImage(
        @Req() req: AuthRequest,
        @UploadedFile() file: MulterFile,
        @Query("folder") folder: string = "gallery",
    ) {
        await this.getMemberIdFromRequest(req);

        if (!file) {
            throw new BadRequestException("업로드할 이미지 파일이 없습니다.");
        }

        const mimeType = file.mimetype ? file.mimetype : "";
        if (!mimeType.startsWith("image/")) {
            throw new BadRequestException("이미지 파일만 업로드할 수 있습니다..");
        }

        const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : "gallery";
        const result = await this.s3Service.uploadFile(file, safeFolder);
        return new ApiResponse(true, "이미지 업로드가 완료되었습니다.", result);
    }
}