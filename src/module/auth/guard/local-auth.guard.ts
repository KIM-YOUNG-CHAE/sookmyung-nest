// Guard 단순히 "local" 전략을 실행시키는 역할
import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport"


@Injectable()
export class LocalAuthGuard extends AuthGuard("local"){;}