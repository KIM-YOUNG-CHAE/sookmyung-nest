import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { BoardRepository } from "../../repository/board/board.repository.js";
import { BoardCreateDTO, ScheduleCreateDTO, UpdateBoardDto } from "../../domain/dto/board.dto.js";
import BoardException from "../../exception/board.exception.js";
import { MemberRepository } from "../../repository/member/member.repository.js";
import { S3Service } from "../s3/s3.service.js";
import { BoardType } from "@prisma/client";

@Injectable()
export class BoardService {
    constructor(
        private readonly boardRepository: BoardRepository,
        private readonly memberRepository: MemberRepository,
        private readonly s3Service: S3Service,
    ) { }

    // 게시글 작성
    async createBoard(memberId: number, boardCreateDTO: BoardCreateDTO) {
        const foundMember = await this.memberRepository.findMemberById(memberId);
        if (!foundMember) {
            throw new BoardException("작성자 회원 정보를 찾을 수 없습니다.");
        }

        if (!boardCreateDTO.title?.trim()) {
            throw new BoardException("제목을 입력해주세요.");
        }

        return await this.boardRepository.saveBoard(memberId, {
            ...boardCreateDTO,
            writer: foundMember.memberName,
        });
    }

    // 학사일정 작성
    async createSchedule(memberId: number, scheduleCreateDTO: ScheduleCreateDTO) {
        const foundMember = await this.memberRepository.findMemberById(memberId);
        if (!foundMember) {
            throw new BoardException("작성자 회원 정보를 찾을 수 없습니다.");
        }

        if (!scheduleCreateDTO.title?.trim() || !scheduleCreateDTO.startDate?.trim()) {
            throw new BoardException("일정 제목과 시작일을 입력해주세요.");
        }

        return await this.boardRepository.saveSchedule(memberId, scheduleCreateDTO);
    }

    // 목록 조회
    async getBoards(
        boardType: BoardType,
        page: number = 1,
        perPage: number = 10,
        searchType?: string,
        keyword?: string,
        category?: string,
    ) {
        const safePage = Math.max(1, Number(page) || 1);
        const safePerPage = Math.max(1, Number(perPage) || 10);
        const skip = (safePage - 1) * safePerPage;
        const trimmedKeyword = keyword?.trim() || "";
        const trimmedCategory = category?.trim() || "";

        const { items, totalCount } = await this.boardRepository.findBoards(
            boardType,
            skip,
            safePerPage,
            searchType,
            trimmedKeyword,
            trimmedCategory,
        );

        const totalPages = Math.max(1, Math.ceil(totalCount / safePerPage));

        return {
            data: items,
            pagination: {
                page: safePage,
                perPage: safePerPage,
                totalPages,
                totalCount,
            },
        };
    }

    // 단건 상세 조회 (조회수 증가 + 이전글/다음글 포함)
    async getBoardDetail(id: number) {
        const existing = await this.boardRepository.findBoardById(id);
        if (!existing) {
            throw new BoardException("게시글을 찾을 수 없습니다.");
        }

        const [updatedBoard, adjacent] = await Promise.all([
            this.boardRepository.incrementViewCount(id),
            this.boardRepository.findAdjacentBoards(existing.boardType, existing.id),
        ]);

        return {
            ...updatedBoard,
            prevPost: adjacent.prevPost,
            nextPost: adjacent.nextPost,
        };
    }

    // 게시글 수정
    async updateBoard(id: number, memberId: number, dto: UpdateBoardDto) {
        const existing = await this.boardRepository.findBoardById(id);
        if (!existing) {
            throw new BoardException("게시글을 찾을 수 없습니다.");
        }

        if (existing.memberId !== memberId) {
            throw new BoardException("본인이 작성한 게시글만 수정할 수 있습니다.");
        }

        if (dto.title !== undefined && !dto.title.trim()) {
            throw new BoardException("제목을 입력해주세요.");
        }

        const { writer: _ignoredWriter, ...safeDto } = dto;
        const updated = await this.boardRepository.updateBoard(id, safeDto);

        const nextThumbUrl = safeDto.thumbUrl;
        if (
            nextThumbUrl !== undefined &&
            existing.thumbUrl &&
            existing.thumbUrl !== nextThumbUrl
        ) {
            try {
                await this.s3Service.deleteFileByUrl(existing.thumbUrl);
            } catch (error) {
                console.error("S3 기존 썸네일 삭제 실패:", existing.thumbUrl, error);
            }
        }

        return updated;
    }

    // 게시글 삭제 (S3 이미지 함께 삭제)
    async deleteBoard(id: number, memberId: number) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new BadRequestException("유효하지 않은 게시글 ID입니다.");
        }

        const existing = await this.boardRepository.findBoardById(id);
        if (!existing) {
            throw new NotFoundException("게시글을 찾을 수 없습니다.");
        }

        if (existing.memberId !== memberId) {
            throw new BoardException("본인이 작성한 게시글만 삭제할 수 있습니다.");
        }

        const urlsToDelete = Array.from(
            new Set([existing.fileUrl, existing.thumbUrl].filter(Boolean)),
        );

        await Promise.all(
            urlsToDelete.map(async (url) => {
                try {
                    await this.s3Service.deleteFileByUrl(url);
                } catch (error) {
                    console.error("S3 파일 삭제 실패:", url, error);
                }
            }),
        );

        await this.boardRepository.deleteBoardById(id);
    }
}