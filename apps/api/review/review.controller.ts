// 外部依赖
import { Controller, Get, Query } from '@nestjs/common';
// 内部依赖
import {
  Allow,
  ROLE_ADMIN,
  ROLE_PARENT,
  ROLE_STUDENT,
  UserId,
} from '@shared';
import type {
  ReviewQueueQueryDto,
  ReviewSummaryQueryDto,
} from './review.query.dto.js';
import { ReviewService } from './review.service.js';

/**
 * 复习（浏览器通道）
 *
 * 注 1：登录鉴权由全局 `TokenGuard` 完成，`@Allow` 只做角色门禁；
 * **真正的数据隔离在服务层的 `scopeOf()`**，角色门禁不防越权。
 * 注 2：路由声明顺序要紧 —— `queue` / `summary` 必须写在将来的 `:id/...` 之前，
 * 否则 `GET /review/queue` 会被 `:id` 先吃掉（Nest 按声明顺序匹配）。
 */
@Controller('review')
export class ReviewController {
  /**
   * 构造函数
   *
   * @param reviewSrv 复习队列服务
   */
  constructor(private readonly reviewSrv: ReviewService) {}

  /**
   * 今日复习队列
   *
   * @param userId 当前用户ID
   * @param query 查询条件
   * @returns 队列与到期总数
   */
  @Get('queue')
  @Allow(ROLE_ADMIN, ROLE_PARENT, ROLE_STUDENT)
  queue(@UserId() userId: number, @Query() query: ReviewQueueQueryDto) {
    return this.reviewSrv.queue(userId, query);
  }

  /**
   * 复习概览
   *
   * @param userId 当前用户ID
   * @param query 查询条件
   * @returns 各状态题数
   */
  @Get('summary')
  @Allow(ROLE_ADMIN, ROLE_PARENT, ROLE_STUDENT)
  summary(@UserId() userId: number, @Query() query: ReviewSummaryQueryDto) {
    return this.reviewSrv.summary(userId, query.studentId);
  }
}
