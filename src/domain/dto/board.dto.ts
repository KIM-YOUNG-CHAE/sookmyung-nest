import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { BoardType } from "@prisma/client";
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Min } from "class-validator";






export class BoardCreateDTO {
  @ApiProperty({ example: "NOTICE", enum: BoardType, description: "게시판 유형" })
  @IsEnum(BoardType)
  boardType: BoardType;

  @ApiProperty({ example: "2026학년도 1학기 수강신청 안내", description: "게시글 제목" })
  @IsString()
  title: string;

  @ApiProperty({ example: "상세 안내 내용입니다.", description: "게시글 내용" })
  @IsString()
  content: string;

  @ApiProperty({ example: "김영채", description: "작성자명" })
  @IsString()
  writer: string;

  @ApiProperty({ example: false, description: "상단 공지 여부", required: false })
  @IsBoolean()
  @IsOptional()
  topNoticeYn?: boolean;

  @ApiProperty({ example: "2026-12-01", description: "공지 시작일", required: false })
  @IsString()
  @IsOptional()
  noticeStartDt?: string;

  @ApiProperty({ example: "2026-12-31", description: "공지 종료일", required: false })
  @IsString()
  @IsOptional()
  noticeEndDt?: string;

  @ApiProperty({ example: "NEWS", description: "게시글 카테고리/유형", required: false })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ example: "", description: "첨부파일 경로", required: false })
  @IsString()
  @IsOptional()
  fileUrl?: string;

  @ApiProperty({ example: "", description: "썸네일 경로", required: false })
  @IsString()
  @IsOptional()
  thumbUrl?: string;
}

export class ScheduleCreateDTO {
  @ApiProperty({ example: "기말고사 기간", description: "학사일정 제목" })
  @IsString()
  title: string;

  @ApiProperty({ example: "전공/교양 기말고사 일정", description: "일정 설명", required: false })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({ example: "2026-12-10", description: "시작일" })
  @IsString()
  startDate: string;

  @ApiProperty({ example: "2026-12-16", description: "종료일", required: false })
  @IsString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ example: "학사", description: "일정 구분", required: false })
  @IsString()
  @IsOptional()
  category?: string;
}

export class UpdateBoardDto {
  @IsOptional()
  @IsEnum(BoardType)
  boardType?: BoardType;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  writer?: string;

  @IsOptional()
  @IsBoolean()
  topNoticeYn?: boolean;

  @IsOptional()
  @IsString()
  noticeStartDt?: string;

  @IsOptional()
  @IsString()
  noticeEndDt?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  fileUrl?: string;

  @IsOptional()
  @IsString()
  thumbUrl?: string;
}

export class BoardQueryDTO {
    @IsOptional()
    @IsEnum(BoardType)
    boardType?: BoardType;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    perPage: number = 10;
}