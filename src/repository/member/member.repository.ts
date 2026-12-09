import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../service/prisma/prisma.service.js";
import { MemberCreateDTO, MemberUpdateDTO } from "../../domain/dto/member.dto.js";
import { PaginatedResult } from "../../common/dto/pagination.dto.js";
import { AuthProvider } from "@prisma/client";

@Injectable()
export class MemberRepository {

    constructor(private readonly prisma: PrismaService) { ; }

    // 이메일 중복 검사
    async checkMemberEmailExists(memberEmail:string){
        const member = await this.prisma.member.findFirst({
            where:{memberEmail:memberEmail}
        })
        // 존재하면 true, 존재하지 않으면 false
        return member !== null;
    }

    // 회원 추가
    async save({
        memberEmail, memberName, memberAge, memberPhone,
        memberPassword, memberProvider, memberProviderId
    }:MemberCreateDTO){
        const memberCreate = {
            memberEmail:memberEmail,
            memberName:memberName,
            memberAge:memberAge,
            memberPhone:memberPhone,
        }

        const memberSocialCreate = {
            memberPassword:memberPassword,
            memberProvider:memberProvider,
            memberProviderId:memberProviderId
        }

        return await this.prisma.member.create({
            data:{
                ...memberCreate,
                socials:{
                    create:memberSocialCreate
                }
            },
            include:{
                socials:true
            }
        })
    }

    // 회원 전체 조회
    async findMembers(page:number = 1, perPage:number = 10){
        const [members, totalCount] = await Promise.all([
           this.prisma.member.findMany({
                skip:(page - 1) * perPage,
                take:perPage,
                orderBy:{memberCreatedAt:"desc"},
                include:{
                    socials:true
                }
            }),
            this.prisma.member.count()
        ])
        const totalPages = Math.ceil(totalCount / perPage)
        return new PaginatedResult(members, page, perPage, totalPages, totalCount)
    }

    // 회원 단일 조회(ID) - 로컬
    async findMemberById(id:number){
        return await this.prisma.member.findUnique({
            where:{id:id},
            include:{
                socials:true
            }
        })
    }

    // 회원 단일 조회(Email, Provider) - 소셜
     async findMemberByEmailAndProvider(memberEmail:string, memberProvider:AuthProvider){
        return await this.prisma.member.findFirst({
            where:{
                memberEmail:memberEmail,
                socials:{
                    some:{
                        memberProvider:memberProvider
                    }
                }
            },
            include:{
                socials:true
            }
        })
    }

    // 회원 수정
    async update(id: number, member: MemberUpdateDTO) {
        // 업데이트가 완료된 사용자의 정보를 다시 조회해서 반환
        return await this.prisma.member.update({
            data: member,
            where: {
                id: id
            },
            include: {
                socials: true
            }
        })
    }

    // 회원 삭제
    async delete(id:number):Promise<void>{
        await this.prisma.member.delete({
            where:{
                id:id
            }
        })
    }



}