// 外部依赖
import 'reflect-metadata';
import { describe, expect, it, vi } from 'vitest';
// 内部依赖
import { ROLE_ADMIN, ROLE_PARENT, ROLE_STUDENT } from '@shared';
import { WrongQuestionController } from './wrong-question.controller.js';
import type { WrongQuestionQueryDto } from './wrong-question.query.dto.js';
import type { WrongQuestionQueryService } from './wrong-question.query.service.js';

/** `Allow` 装饰器写入的元数据键，注：见 `shared/common/common.controller.ts` */
const ROLE_KEY = 'role';

/**
 * 组装被测控制器
 *
 * @returns 被测控制器与服务替身
 */
function controllerOf() {
  /** 查询服务替身 */
  const querySrv = {
    list: vi.fn(async () => ({ total: 0, data: [] })),
    show: vi.fn(async () => ({ id: 21 })),
  };
  return {
    controller: new WrongQuestionController(
      querySrv as unknown as WrongQuestionQueryService,
    ),
    querySrv,
  };
}

/**
 * 取原型上的方法
 *
 * @param name 方法名
 * @returns 方法引用，用于读它身上的元数据
 */
function handlerOf(name: 'list' | 'show'): () => void {
  return Object.getOwnPropertyDescriptor(
    WrongQuestionController.prototype,
    name,
  )?.value as () => void;
}

describe('错题查询控制器', () => {
  it('列表把当前用户ID与查询条件原样交给服务', async () => {
    const { controller, querySrv } = controllerOf();
    /** 查询条件 */
    const query: WrongQuestionQueryDto = { pi: 2, ps: 10, status: 'draft' };

    await controller.list(7, query);

    expect(querySrv.list).toHaveBeenCalledWith(7, query);
  });

  it('详情把当前用户ID与题目ID原样交给服务', async () => {
    const { controller, querySrv } = controllerOf();

    await controller.show(7, 21);

    expect(querySrv.show).toHaveBeenCalledWith(7, 21);
  });

  it('两条路由都放行 admin / parent / student —— 数据隔离在服务层', () => {
    // 注：这里断言的是"角色门禁没漏配"，越权由 scopeOf() + 404 兜底，
    // 两者缺一不可（只配角色 = 家长之间可以互看）
    expect(Reflect.getMetadata(ROLE_KEY, handlerOf('list'))).toEqual([
      ROLE_ADMIN,
      ROLE_PARENT,
      ROLE_STUDENT,
    ]);
    expect(Reflect.getMetadata(ROLE_KEY, handlerOf('show'))).toEqual([
      ROLE_ADMIN,
      ROLE_PARENT,
      ROLE_STUDENT,
    ]);
  });
});
