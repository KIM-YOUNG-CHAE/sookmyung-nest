import { BadRequestException } from "@nestjs/common";

export default class MemberException extends BadRequestException{
    constructor(message:string){
        super(message)
    }
}