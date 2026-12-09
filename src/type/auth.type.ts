import { Request } from "express";
import { OauthLoginDTO } from "../domain/dto/auth.dto.js";

export interface JwtPayload{
    id:number;
    memberEmail?:string;
    memberProvider?:string;
    iat?:number; // 만들어진 시간
    exp?:number; // 만료 시간
}

export interface AuthRequest extends Request{
    user:JwtPayload;
}


export interface AuthSocialRequest extends Request {
    user: OauthLoginDTO;
}