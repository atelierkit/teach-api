// 外部依赖
import { Controller, Get, UseGuards } from '@nestjs/common';
// 内部依赖
import {
  ApiKeyGuard,
  ApiKeyOnly,
  ApiScopes,
  RequireScope,
  SCOPE_WQ_WRITE,
  StudentKeyId,
} from '@shared';
import { StudentService } from '../student/student.service.js';

/**
 * 采集接口（学生端 agent 专用，走 API Key 通道）
 *
 * 类上两个标记缺一不可：
 * - `@ApiKeyOnly()`：让全局 `TokenGuard` 不要求 `token` 头（学生端没有 JWT）；
 * - `@UseGuards(ApiKeyGuard)`：真正校验 Key 并把学生身份挂到请求上。
 * 只写前者 = 裸奔，只写后者 = 请求先被 `TokenGuard` 拦成 401。
 */
@Controller('capture')
@ApiKeyOnly()
@UseGuards(ApiKeyGuard)
export class CaptureController {
  /**
   * 构造函数
   *
   * @param studentSrv 学生服务，注：只用不鉴权的 `showById`，Key 已是身份
   */
  constructor(private readonly studentSrv: StudentService) {}

  /**
   * 连通性自检
   *
   * 学生填完 `apiBaseUrl` + `studentKey` 后立刻调一次，当场看到「已连接：某某」。
   * 没有这个接口，配错 Key 或地址要等到传完一整页、识别完 6 题才报错，
   * 那时学生会以为"系统坏了"。
   *
   * @param studentId Key 对应的学生ID
   * @param scopes 本次 Key 的授权范围
   * @returns 连通结果
   */
  @Get('ping')
  @RequireScope(SCOPE_WQ_WRITE)
  async ping(
    @StudentKeyId() studentId: number,
    @ApiScopes() scopes: string[],
  ) {
    const student = await this.studentSrv.showById(studentId);
    return {
      ok: true,
      studentId,
      studentName: student?.name ?? '',
      scopes,
    };
  }
}
