// 外部依赖
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
// 内部依赖
import { StudentEntity } from './student.entity.js';
import { StudentService } from './student.service.js';

/**
 * 造一条学生档案
 *
 * @param partial 覆盖字段
 * @returns 学生实体
 */
function studentOf(partial: Partial<StudentEntity> = {}): StudentEntity {
  return {
    id: 1,
    name: '小明',
    grade: '八年级',
    accountUserId: null,
    createdByUserId: 0,
    create: { userId: 0, at: 100 },
    update: { userId: 0, operate: 'create', operateId: 0, reqId: 0, at: 100 },
    ...partial,
  } as StudentEntity;
}

/**
 * 组装被测服务
 *
 * @param options 当前账号角色与学生/关联数据
 * @returns 被测服务与替身
 */
function serviceOf(
  options: {
    roles?: string[];
    students?: StudentEntity[];
    relations?: { studentId: number; relation: string }[];
    ownStudentId?: number | null;
  } = {},
) {
  /** 角色 */
  const roles = options.roles ?? [];
  /** 学生数据 */
  const students = options.students ?? [];
  /** 关联数据 */
  const relations = options.relations ?? [];
  /** 学生仓储替身 */
  const studentRepository = {
    find: vi.fn(async (_arg: unknown) => students),
    findOne: vi.fn(async (arg: { where: Record<string, unknown> }) => {
      if ('accountUserId' in arg.where) {
        return options.ownStudentId ? { id: options.ownStudentId } : null;
      }
      return students.find((row) => row.id === arg.where['id']) ?? null;
    }),
    insert: vi.fn(async (_value: unknown) => ({ identifiers: [{ id: 99 }] })),
    update: vi.fn(async (_criteria: unknown, _value: unknown) => ({
      affected: 1,
    })),
  };
  /** 关联仓储替身 */
  const relationRepository = {
    find: vi.fn(async (_arg: unknown) => relations),
    findOne: vi.fn(async (_arg: unknown) => null),
    insert: vi.fn(async (_value: unknown) => ({ identifiers: [{ id: 1 }] })),
    update: vi.fn(async (_criteria: unknown, _value: unknown) => ({
      affected: 1,
    })),
  };
  /** 用户服务替身 */
  const userSrv = { show: vi.fn(async () => ({ id: 1, roles })) };
  /** 被测服务 */
  const service = new StudentService(
    studentRepository as never,
    relationRepository as never,
    userSrv as never,
  );
  return { service, studentRepository, relationRepository, userSrv };
}

describe('学生服务的数据隔离', () => {
  it('家长列表只带关联学生的 ID 条件', async () => {
    const { service, studentRepository } = serviceOf({
      roles: ['parent'],
      students: [studentOf({ id: 9 })],
      relations: [
        { studentId: 9, relation: 'parent' },
        { studentId: 3, relation: 'parent' },
      ],
    });

    await service.list(2, {});

    /** 查询条件 */
    const arg = studentRepository.find.mock.calls[0][0] as {
      where: { id?: { value: number[] } };
    };
    expect(arg.where.id?.value).toEqual([3, 9]);
  });

  it('管理员列表不带 ID 条件', async () => {
    const { service, studentRepository } = serviceOf({ roles: ['admin'] });

    await service.list(1, {});

    /** 查询条件 */
    const arg = studentRepository.find.mock.calls[0][0] as {
      where: { id?: unknown };
    };
    expect(arg.where.id).toBeUndefined();
  });

  it('学生读别人的档案抛 404，且不查库', async () => {
    const { service, studentRepository } = serviceOf({
      roles: ['student'],
      ownStudentId: 42,
      students: [studentOf({ id: 43 })],
    });

    await expect(service.show(7, 43)).rejects.toBeInstanceOf(NotFoundException);
    // 越权判断在查库之前就短路 —— 不给「这个 ID 是否存在」的探测机会。
    // 注：`scopeOf` 自己会查一次 `where.accountUserId`（找该账号的学生档案），
    // 所以断言的是「没有按 id 去查目标学生」，不是「完全没查库」。
    const lookedUpTarget = studentRepository.findOne.mock.calls.some(
      (call) => 'id' in (call[0] as { where: Record<string, unknown> }).where,
    );
    expect(lookedUpTarget).toBe(false);
  });

  it('学生读自己的档案成功', async () => {
    const { service } = serviceOf({
      roles: ['student'],
      ownStudentId: 42,
      students: [studentOf({ id: 42, name: '小红' })],
    });

    const view = await service.show(7, 42);

    expect(view).toMatchObject({ id: 42, name: '小红' });
  });

  it('学生不能建档', async () => {
    const { service, studentRepository } = serviceOf({
      roles: ['student'],
      ownStudentId: 42,
    });

    await expect(service.create(7, { name: '小明' }, 1)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(studentRepository.insert).not.toHaveBeenCalled();
  });

  it('家长建档后自动绑定，否则建完自己看不见', async () => {
    const { service, relationRepository } = serviceOf({ roles: ['parent'] });

    const view = await service.create(
      2,
      { name: ' 小明 ', grade: '八年级' },
      1,
    );

    expect(view).toMatchObject({
      id: 99,
      name: '小明',
      grade: '八年级',
      accountUserId: null,
    });
    expect(relationRepository.insert).toHaveBeenCalledTimes(1);
    /** 绑定内容 */
    const row = relationRepository.insert.mock.calls[0][0] as {
      studentId: number;
      userId: number;
      status: string;
    };
    expect(row).toMatchObject({ studentId: 99, userId: 2, status: 'active' });
  });
});

describe('按 ID 直取学生（Key 通道专用）', () => {
  it('不判权限、不查账号角色，直接按 id 查库', async () => {
    const { service, studentRepository, userSrv } = serviceOf({
      // 注：故意给一个没有任何权限的角色 —— showById 不该看它
      roles: [],
      students: [studentOf({ id: 3, name: '戚泽然' })],
    });

    const view = await service.showById(3);

    expect(view).toMatchObject({ id: 3, name: '戚泽然' });
    expect(userSrv.show).not.toHaveBeenCalled();
    /** 查询条件 */
    const arg = studentRepository.findOne.mock.calls[0][0] as {
      where: { id: number };
    };
    expect(arg.where).toEqual({ id: 3 });
  });

  it('学生不存在时返回 null（由调用方决定 404 还是空值）', async () => {
    const { service } = serviceOf({ students: [] });

    await expect(service.showById(404)).resolves.toBeNull();
  });
});
