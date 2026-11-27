// 外部依赖
import type { EntityManager } from 'typeorm';
// 内部依赖
import { BUILTIN_ROLES } from './role.constant.js';
import { RoleEntity } from './role.entity.js';

/**
 * 写入内置角色
 *
 * 注 1：用 `orIgnore()` 而不是 upsert —— 管理员可能改过角色的名称与说明，
 * 每次启动都覆盖回去是把用户的编辑当垃圾。
 * 注 2：必须在初始化事务里调用，否则「管理员建好了、角色表还空着」，
 * 角色管理页会是白板。
 *
 * @param manager 事务管理器
 * @param userId 操作者用户ID（初始化时为 0）
 * @param reqId 请求ID
 * @param at 操作时间（毫秒）
 */
export async function seedRoles(
  manager: EntityManager,
  userId: number,
  reqId: number,
  at: number,
): Promise<void> {
  await manager
    .getRepository(RoleEntity)
    .createQueryBuilder()
    .insert()
    .values(
      BUILTIN_ROLES.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        sort: role.sort,
        status: true,
        create: { userId, at },
        update: { userId, operate: 'setup', operateId: 0, reqId, at },
      })),
    )
    .orIgnore()
    .execute();
}
