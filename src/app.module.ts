import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { MemberModule } from './module/member/member.module.js';
import { CoreModule } from './module/core/core.module.js';
import { AuthModule } from './module/auth/auth.module.js';
import { BoardModule } from './module/board/board.module.js';
import { ScheduleModule } from './module/schedule/schedule.module.js';

@Module({
  imports: [
    CoreModule, // 전역 인프라
    ThrottlerModule.forRoot([
      {
        ttl: 60_000, // 60초(밀리초 기준)
        limit: 60, // 60초 동안 최대 60회 요청 허용
      },
    ]),
    MemberModule,
    AuthModule,
    BoardModule,
    ScheduleModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}