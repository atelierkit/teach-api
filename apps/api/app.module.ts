// 外部依赖
import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
// 内部依赖
import {
  DbErrorFilter,
  ReqInterceptor,
  RetryAfterFilter,
  SetupGuard,
  SharedModule,
  TokenGuard,
} from '@shared';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CaptureModule } from './capture/capture.module.js';
import { buildDataSourceOptions } from './database/data-source.options.js';
import { KnowledgeModule } from './knowledge/knowledge.module.js';
import { ReviewModule } from './review/review.module.js';
import { StatsModule } from './stats/stats.module.js';
import { StudentModule } from './student/student.module.js';
import { WrongQuestionModule } from './wrong-question/wrong-question.module.js';
import { VALIDATION_PIPE_OPTIONS } from './validation.options.js';

/** 主模块 */
@Module({
  imports: [
    ConfigModule.forRoot({
      // 开发/联调按 APP_PROFILE 加载 profile 文件，.env 作兜底
      envFilePath: [`.env.${process.env.APP_PROFILE}`, '.env'],
    }),
    TypeOrmModule.forRootAsync({
      /**
       * 连接参数与迁移 CLI 共用一份（`database/data-source.options.ts`）
       *
       * 注：这里不再单写 host/port/synchronize。两边各写一套的实际后果是
       * 「应用连的库」与「迁移落的库」可以不同，而本地只连一个库时完全看不出来。
       */
      useFactory: () => buildDataSourceOptions(),
    }),
    SharedModule,
    AuthModule,
    AdminModule,
    StudentModule,
    CaptureModule,
    WrongQuestionModule,
    KnowledgeModule,
    ReviewModule,
    StatsModule,
  ],
  providers: [
    // 注：全局守卫按注册顺序执行，初始化守卫必须排在令牌守卫之前
    { provide: APP_GUARD, useClass: SetupGuard },
    { provide: APP_GUARD, useClass: TokenGuard },
    { provide: APP_FILTER, useClass: RetryAfterFilter },
    { provide: APP_FILTER, useClass: DbErrorFilter },
    { provide: APP_INTERCEPTOR, useClass: ReqInterceptor },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe(VALIDATION_PIPE_OPTIONS),
    },
  ],
})
export class AppModule {}
