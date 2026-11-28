// 外部依赖
import { describe, expect, it } from 'vitest';
// 内部依赖
import type { QuestionStatus } from './wrong-question.constant.js';
import { planTransition, sourceStatusesOf } from './wrong-question.state.js';

describe('状态迁移：确认', () => {
  it('草稿 → 已确认', () => {
    expect(planTransition('draft', 'confirm')).toEqual({
      next: 'confirmed',
      conflict: null,
    });
  });

  it.each<QuestionStatus>(['confirmed', 'reviewing', 'mastered'])(
    '%s 视为「已确认过」，幂等不报错',
    (status) => {
      expect(planTransition(status, 'confirm')).toEqual({
        next: null,
        conflict: null,
      });
    },
  );

  it('已丢弃的题不能确认（丢弃是终态之一）', () => {
    const plan = planTransition('discarded', 'confirm');

    expect(plan.next).toBeNull();
    expect(plan.conflict).toBe('题目已丢弃，无法确认');
  });
});

describe('状态迁移：丢弃', () => {
  it.each<QuestionStatus>(['draft', 'confirmed'])('%s 可以丢弃', (status) => {
    expect(planTransition(status, 'discard')).toEqual({
      next: 'discarded',
      conflict: null,
    });
  });

  it('已丢弃的题重复丢弃幂等', () => {
    expect(planTransition('discarded', 'discard')).toEqual({
      next: null,
      conflict: null,
    });
  });

  it.each<QuestionStatus>(['reviewing', 'mastered'])(
    '%s 不能丢弃 —— 设计里没有从复习节奏指出去的箭头',
    (status) => {
      const plan = planTransition(status, 'discard');

      expect(plan.next).toBeNull();
      expect(plan.conflict).toBe('题目已在复习中或已掌握，不能丢弃');
    },
  );
});

describe('并发守卫的来源状态', () => {
  it('确认只允许从草稿写', () => {
    expect(sourceStatusesOf('confirm')).toEqual(['draft']);
  });

  it('丢弃允许从草稿与已确认写', () => {
    expect(sourceStatusesOf('discard')).toEqual(['draft', 'confirmed']);
  });
});
