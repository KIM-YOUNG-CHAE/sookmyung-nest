import { Module } from '@nestjs/common';
import { MemberModule } from './module/member/member.module.js';
import { CoreModule } from './module/core/core.module.js';
import { AuthModule } from './module/auth/auth.module.js';
import { BoardModule } from './module/board/board.module.js';


@Module({
  imports: [
    CoreModule, // 전역 인프라
    MemberModule,
    AuthModule,
    BoardModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
