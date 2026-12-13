import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class ScheduleCreateDTO {
  @ApiProperty({ example: "기말고사 기간", description: "학사일정 제목" })
  @IsString()
  title: string;

  @ApiProperty({ example: "전공/교양 기말고사 일정", description: "일정 설명", required: false })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({ example: "2026-12-10", description: "시작일 (YYYY-MM-DD)" })
  @IsString()
  startDate: string;

  @ApiProperty({ example: "2026-12-16", description: "종료일 (YYYY-MM-DD)", required: false })
  @IsString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ example: "학사", description: "일정 구분", required: false })
  @IsString()
  @IsOptional()
  category?: string;
}

export class ScheduleUpdateDTO {
  @ApiProperty({ example: "기말고사 기간 변경", description: "학사일정 제목", required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ example: "수정된 일정 설명", description: "일정 설명", required: false })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({ example: "2026-12-11", description: "시작일 (YYYY-MM-DD)", required: false })
  @IsString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ example: "2026-12-17", description: "종료일 (YYYY-MM-DD)", required: false })
  @IsString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ example: "시험", description: "일정 구분", required: false })
  @IsString()
  @IsOptional()
  category?: string;
}

export class ScheduleQueryDTO {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month?: number;

  @IsOptional()
  @IsString()
  category?: string;
}