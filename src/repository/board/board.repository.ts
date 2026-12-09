import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../service/prisma/prisma.service.js";
import { BoardCreateDTO, ScheduleCreateDTO, UpdateBoardDto } from "../../domain/dto/board.dto.js";
import { BoardType } from "@prisma/client";

@Injectable()
export class BoardRepository {
    constructor(private readonly prisma: PrismaService) { }

    // 일반/뉴스/갤러리/FAQ 게시글 생성
    async saveBoard(memberId: number, boardCreateDTO: BoardCreateDTO) {
        return await this.prisma.board.create({
            data: {
                boardType: boardCreateDTO.boardType,
                title: boardCreateDTO.title,
                content: boardCreateDTO.content,
                writer: boardCreateDTO.writer,
                topNoticeYn: boardCreateDTO.topNoticeYn ?? false,
                noticeStartDt: boardCreateDTO.noticeStartDt || null,
                noticeEndDt: boardCreateDTO.noticeEndDt || null,
                category: boardCreateDTO.category || null,
                fileUrl: boardCreateDTO.fileUrl || null,
                thumbUrl: boardCreateDTO.thumbUrl || null,
                memberId,
            },
        });
    }

    // 학사일정 생성
    async saveSchedule(memberId: number, scheduleCreateDTO: ScheduleCreateDTO) {
        return await this.prisma.academicSchedule.create({
            data: {
                ...scheduleCreateDTO,
                memberId,
            },
        });
    }

    // 목록 조회 (페이지네이션 적용, 전체 개수 함께 반환)
    async findBoards(
        boardType: BoardType,
        skip: number,
        take: number,
        searchType?: string,
        keyword?: string,
        category?: string,
    ) {
        const where: any = {
            boardType,
        };

        if (category && category !== "all" && category !== "전체") {
            where.category = category;
        }

        if (keyword) {
            if (searchType === "title") {
                where.title = { contains: keyword };
            } else if (searchType === "writer") {
                where.writer = { contains: keyword };
            } else {
                where.OR = [
                    { title: { contains: keyword } },
                    { content: { contains: keyword } },
                    { writer: { contains: keyword } },
                ];
            }
        }

        const [items, totalCount] = await Promise.all([
            this.prisma.board.findMany({
                where,
                skip,
                take,
                orderBy: [
                    { topNoticeYn: "desc" }, // 평소 목록·검색 결과 모두 상단 공지 최우선
                    { id: "desc" },          // 그다음 최신순
                ],
            }),
            this.prisma.board.count({ where }),
        ]);

        return { items, totalCount };
    }

    // 단건 상세 조회
    async findBoardById(id: number) {
        return await this.prisma.board.findUnique({
            where: { id },
        });
    }

    // 상세 이전글, 다음글
    async findAdjacentBoards(boardType: BoardType, currentId: number) {
        const [prevPost, nextPost] = await Promise.all([
            this.prisma.board.findFirst({
                where: {
                    boardType,
                    id: { lt: currentId },
                },
                orderBy: { id: "desc" },
                select: { id: true, title: true },
            }),
            this.prisma.board.findFirst({
                where: {
                    boardType,
                    id: { gt: currentId },
                },
                orderBy: { id: "asc" },
                select: { id: true, title: true },
            }),
        ]);

        return { prevPost, nextPost };
    }

    // 조회수 카운트
    async incrementViewCount(id: number) {
        return await this.prisma.board.update({
            where: { id },
            data: {
                viewCount: { increment: 1 },
            },
        });
    }

    // 게시글 수정
    async updateBoard(id: number, dto: UpdateBoardDto) {
        return await this.prisma.board.update({
            where: { id },
            data: {
                ...(dto.boardType !== undefined && { boardType: dto.boardType }),
                ...(dto.title !== undefined && { title: dto.title }),
                ...(dto.content !== undefined && { content: dto.content }),
                ...(dto.writer !== undefined && { writer: dto.writer }),
                ...(dto.topNoticeYn !== undefined && { topNoticeYn: dto.topNoticeYn }),
                ...(dto.noticeStartDt !== undefined && {
                    noticeStartDt: dto.noticeStartDt || null,
                }),
                ...(dto.noticeEndDt !== undefined && {
                    noticeEndDt: dto.noticeEndDt || null,
                }),
                ...(dto.category !== undefined && { category: dto.category || null }),
                ...(dto.fileUrl !== undefined && { fileUrl: dto.fileUrl || null }),
                ...(dto.thumbUrl !== undefined && { thumbUrl: dto.thumbUrl || null }),
            },
        });
    }

    // 게시글 삭제
    async deleteBoardById(id: number) {
        return this.prisma.board.delete({
            where: { id },
        });
    }
}