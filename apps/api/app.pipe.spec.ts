// 外部依赖
import 'reflect-metadata';
import { ValidationPipe, type ArgumentMetadata } from '@nestjs/common';
import { Transform, type TransformFnParams } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { describe, expect, it } from 'vitest';
// 内部依赖
import { VALIDATION_PIPE_OPTIONS } from './validation.options.js';

/**
 * 查询串分页字段（仅测试夹具）
 *
 * 注：原先这里借用了 `data` 域的真实 DTO 作夹具，教辅项目裁掉了该域，
 * 故在测试内自备一份**同构**的最小 DTO —— 被验证的是全局管道的配置与
 * 「查询串字符串 → number」这条链路，而不是某个具体业务 DTO。
 * 将来若在业务域里出现同类分页 DTO，可改回引用真实类型（更贴近生产）。
 */
class PageQueryDto {
  /** 页码（从 1 起） */
  @IsOptional()
  @Transform(toNumberOrUndefined)
  @IsInt({ message: 'page 必须是整数' })
  @Min(1)
  page?: number;

  /** 每页条数 */
  @IsOptional()
  @Transform(toNumberOrUndefined)
  @IsInt({ message: 'size 必须是整数' })
  @Min(1)
  @Max(200)
  size?: number;

  /** 关键字 */
  @IsOptional()
  keyword?: string;
}

/**
 * 查询串里的数字文本 → number
 *
 * ⚠️ `@Query()` 给到的所有值都是**字符串**，而 `@IsInt()` 只认 number。
 * 空串当作「未填」，避免 `Number('') === 0` 去撞 `@Min(1)`。
 */
function toNumberOrUndefined({ value }: TransformFnParams): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  return typeof value === 'number' ? value : Number(value);
}

/** 造一份 `@Query()` 的校验元数据 */
const QUERY_META: ArgumentMetadata = { type: 'query', metatype: PageQueryDto };

/** 用全局配置构造管道 */
function pipe(): ValidationPipe {
  return new ValidationPipe(VALIDATION_PIPE_OPTIONS);
}

describe('全局校验管道', () => {
  it('whitelist 与 transform 都开启', () => {
    expect(VALIDATION_PIPE_OPTIONS.whitelist).toBe(true);
    // 回归：曾只有 whitelist —— @Query() 全是字符串，@IsInt() 只认 number，
    // 于是「带 page/size 的请求恒 400（page must be an integer number）」
    expect(VALIDATION_PIPE_OPTIONS.transform).toBe(true);
  });

  it("不开隐式转换（Boolean('false') === true 会把开关字段静默改成开启）", () => {
    expect(VALIDATION_PIPE_OPTIONS.transformOptions?.enableImplicitConversion).toBeFalsy();
  });

  it('分页参数以查询串提交时被转成数字', async () => {
    const out = (await pipe().transform(
      { keyword: '函数', page: '2', size: '100' },
      QUERY_META,
    )) as PageQueryDto;

    expect(out.page).toBe(2);
    expect(out.size).toBe(100);
    expect(out.keyword).toBe('函数');
  });

  it('page= 空串当作未填（不是 0，否则会撞 @Min(1)）', async () => {
    const out = (await pipe().transform({ page: '', size: '' }, QUERY_META)) as PageQueryDto;

    expect(out.page).toBeUndefined();
    expect(out.size).toBeUndefined();
  });

  it('page 为非数字文本仍被拦成 400', async () => {
    await expect(pipe().transform({ page: 'abc' }, QUERY_META)).rejects.toThrow();
  });

  it('拦截结果是逐字段的 { code, message, fields }，agent 靠 fields 自愈', async () => {
    /** 校验失败的异常 */
    const error = await pipe()
      .transform({ page: 'abc' }, QUERY_META)
      .catch((err: unknown) => err);
    /** 响应体 */
    const body = (error as { getResponse(): unknown }).getResponse() as {
      code: string;
      message: string;
      fields: { field: string; reason: string }[];
    };

    expect(body.code).toBe('VALIDATION_FAILED');
    expect(typeof body.message).toBe('string');
    // 注：只回一句 "Bad Request" 的话，调用方只能整批重试；有了 field 才知道改哪一项
    expect(body.fields.map((item) => item.field)).toContain('page');
    // 注：同一字段的多条约束各占一行（NaN 同时不满足 @IsInt 与 @Min），顺序不做保证
    expect(body.fields.map((item) => item.reason)).toContain('page 必须是整数');
  });
});
