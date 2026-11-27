// 外部依赖
import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
// 内部依赖
import { Allow, ROLE_ADMIN, ROLE_PARENT, ROLE_STUDENT, UserId } from '@shared';
import { WrongQuestionQueryDto } from './wrong-question.query.dto.js';
import { WrongQuestionQueryService } from './wrong-question.query.service.js';

/**
 * 错题查询（浏览器通道）
 *
 * 与 `CaptureQuestionController`（agent 通道、走 API Key）并存：同一个业务域，
 * 两种凭据互不替代 —— agent 只能写，浏览器这边只读（M3 第二步才加状态变更）。
 *
 * 注 1：登录鉴权由全局 `TokenGuard` 完成，`@Allow` 只做角色门禁；
 * **真正的数据隔离在 `WrongQuestionQueryService` 里**（`scopeOf()` + 越权 404），
 * 角色门禁不防越权：`parent` 与 `parent` 之间也互相看不见。
 * 注 2：`student` 也在放行之列，但只能看到自己 —— 范围仍由 `scopeOf()` 决定。
 */
@Controller('wrong-question')
export class WrongQuestionController {
  /**
   * 构造函数
   *
   * @param querySrv 错题查询服务
   */
  constructor(private readonly querySrv: WrongQuestionQueryService) {}

  /**
   * 错题列表
   *
   * 服务端分页（`pi` / `ps`），返回 `{ total, data }` 与 `operate` / `req` 两个日志列表一致，
   * 前端 `st` 配 `[page]="{ front: false }"` 直接可用。
   *
   * @param userId 当前用户ID
   * @param query 查询条件
   * @returns 总条数与当前页数据
   */
  @Get()
  @Allow(ROLE_ADMIN, ROLE_PARENT, ROLE_STUDENT)
  list(@UserId() userId: number, @Query() query: WrongQuestionQueryDto) {
    return this.querySrv.list(userId, query);
  }

  /**
   * 错题详情
   *
   * @param userId 当前用户ID
   * @param id 题目ID
   * @returns 错题视图
   */
  @Get(':id')
  @Allow(ROLE_ADMIN, ROLE_PARENT, ROLE_STUDENT)
  show(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.querySrv.show(userId, id);
  }
}
