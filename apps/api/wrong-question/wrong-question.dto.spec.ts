// 外部依赖
import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
// 内部依赖
import { validationFieldsOf } from '../shared/common/validation.exception.js';
import { QuestionBatchDto } from './wrong-question.dto.js';
import { QUESTION_BATCH_MAX } from './wrong-question.constant.js';

/**
 * 校验一份提交内容
 *
 * @param body 原始请求体
 * @returns 逐字段原因
 */
async function fieldsOf(body: unknown) {
  const dto = plainToInstance(QuestionBatchDto, body);
  return validationFieldsOf(await validate(dto, { whitelist: true }));
}

/**
 * 造一道合法的题
 *
 * @param partial 覆盖字段
 * @returns 请求体里的一道题
 */
function itemOf(partial: Record<string, unknown> = {}): Record<string, unknown> {
  return { seq: 1, type: 'fill', stem: '解方程 x²=1', complete: true, ...partial };
}

describe('QuestionBatchDto', () => {
  it('最小合法载荷通过', async () => {
    expect(await fieldsOf({ items: [itemOf()] })).toEqual([]);
  });

  it('完整载荷通过（含选择题选项与全部可选字段）', async () => {
    expect(
      await fieldsOf({
        items: [
          itemOf({
            type: 'choice',
            stemLatex: 'x^2=1',
            options: [
              { key: 'A', text: '1' },
              { key: 'B', text: '-1' },
            ],
            answer: 'C',
            studentAnswer: 'D',
            answerStruck: true,
            verdict: 'wrong',
            nodeIds: ['node-1'],
            causeTags: ['calc', 'careless'],
            difficulty: 4,
            confidence: 0.42,
          }),
        ],
      }),
    ).toEqual([]);
  });

  it('嵌套错误带下标路径 —— agent 靠 items.0.stem 定位到具体一项', async () => {
    const fields = await fieldsOf({ items: [itemOf({ stem: '   ' })] });

    expect(fields.map((field) => field.field)).toContain('items.0.stem');
    expect(fields.some((field) => field.reason.includes('题干不能为空'))).toBe(
      true,
    );
  });

  it('第二项出错时路径是 items.1.*，不是 items', async () => {
    const fields = await fieldsOf({
      items: [itemOf({ seq: 1 }), itemOf({ seq: 2, type: 'essay' })],
    });

    expect(fields).toHaveLength(1);
    expect(fields[0].field).toBe('items.1.type');
  });

  it('complete 必填 —— 缺了不能默默当"完整"入库', async () => {
    const fields = await fieldsOf({
      items: [{ seq: 1, type: 'fill', stem: '题干' }],
    });

    expect(fields.map((field) => field.field)).toContain('items.0.complete');
  });

  it('题号必须从 1 开始且是整数', async () => {
    expect(
      (await fieldsOf({ items: [itemOf({ seq: 0 })] })).map((f) => f.field),
    ).toContain('items.0.seq');
    expect(
      (await fieldsOf({ items: [itemOf({ seq: 1.5 })] })).map((f) => f.field),
    ).toContain('items.0.seq');
    // 注：字符串数字是宽容的（agent 偶尔把数字写成字符串），要能转过去
    expect(await fieldsOf({ items: [itemOf({ seq: '3' })] })).toEqual([]);
  });

  it('难度与置信度有区间', async () => {
    expect(
      (await fieldsOf({ items: [itemOf({ difficulty: 6 })] })).map(
        (f) => f.field,
      ),
    ).toContain('items.0.difficulty');
    expect(
      (await fieldsOf({ items: [itemOf({ confidence: 1.5 })] })).map(
        (f) => f.field,
      ),
    ).toContain('items.0.confidence');
  });

  it('错因标签只认枚举值', async () => {
    expect(
      (await fieldsOf({ items: [itemOf({ causeTags: ['lazy'] })] })).map(
        (f) => f.field,
      ),
    ).toContain('items.0.causeTags');
  });

  it('选项必须是对象数组（字符串会被逐项报错，路径定位到第几个选项）', async () => {
    const fields = await fieldsOf({
      items: [itemOf({ options: ['A', 'B'] })],
    });

    expect(fields).not.toHaveLength(0);
    expect(
      fields.every((field) => field.field.startsWith('items.0.options')),
    ).toBe(true);
  });

  it('选项的 key 不能为空', async () => {
    const fields = await fieldsOf({
      items: [itemOf({ options: [{ key: ' ', text: '1' }] })],
    });

    expect(fields.map((field) => field.field)).toContain(
      'items.0.options.0.key',
    );
  });

  it('空列表拒绝（一次提交至少要有一道题）', async () => {
    expect((await fieldsOf({ items: [] })).map((f) => f.field)).toEqual([
      'items',
    ]);
  });

  it('超过批量上限拒绝', async () => {
    const fields = await fieldsOf({
      items: Array.from({ length: QUESTION_BATCH_MAX + 1 }, (_unused, index) =>
        itemOf({ seq: index + 1 }),
      ),
    });

    expect(fields.map((field) => field.field)).toContain('items');
  });

  it('字符串 "false" 转成 false，不会被 Boolean() 悄悄改成 true', async () => {
    const dto = plainToInstance(QuestionBatchDto, {
      items: [itemOf({ complete: 'false' })],
    });

    expect(dto.items[0].complete).toBe(false);
    expect(await validate(dto, { whitelist: true })).toEqual([]);
  });

  it('不认识的字段被白名单剥掉（与全局 ValidationPipe 行为一致）', async () => {
    const dto = plainToInstance(QuestionBatchDto, {
      items: [itemOf({ studentId: 2 })],
    });
    await validate(dto, { whitelist: true });

    // 注：学生身份只来自 API Key，请求体里没有这个参数可传
    expect(dto.items[0]).not.toHaveProperty('studentId');
  });
});
