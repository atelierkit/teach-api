// 外部依赖
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
// 内部依赖
import {
  QUESTION_STATUSES,
  VERDICTS,
  type QuestionStatus,
  type Verdict,
} from './wrong-question.constant.js';

/**
 * 错题列表查询DTO
 *
 * 注：全局 `ValidationPipe` 开了 `whitelist`，未加装饰器的字段会被静默剥掉，
 * 所以每个可传字段都必须在这里出现。分页上限**不在这里拦** —— 越界的 `ps`
 * 由服务层夹到上限，返回 400 只会让前端的页码选择器变成可用性问题。
 */
export class WrongQuestionQueryDto {
  /** 页码，从 1 开始 */
  @IsInt({ message: '页码必须是整数' })
  @Min(1, { message: '页码最小为 1' })
  @IsOptional()
  @Type(() => Number)
  pi?: number;

  /** 每页条数，默认 20，上限由服务层夹到 100 */
  @IsInt({ message: '每页条数必须是整数' })
  @Min(1, { message: '每页条数最小为 1' })
  @IsOptional()
  @Type(() => Number)
  ps?: number;

  /** 学生ID，注：不在当前账号可见范围内时按 404 处理（不泄露该学生是否存在） */
  @IsInt({ message: '学生ID必须是整数' })
  @IsOptional()
  @Type(() => Number)
  studentId?: number;

  /**
   * 题目状态
   *
   * 注：不传时**默认排除 `discarded`** —— 丢弃的题不该混在日常清单里；
   * 要看被丢弃的，显式传 `status=discarded`。
   */
  @IsIn(QUESTION_STATUSES, { message: '题目状态取值不正确' })
  @IsOptional()
  status?: QuestionStatus;

  /** 判定（对 / 错 / 未知） */
  @IsIn(VERDICTS, { message: '判定取值不正确' })
  @IsOptional()
  verdict?: Verdict;

  /** 题干关键字（不区分大小写的模糊匹配） */
  @IsString({ message: '关键字必须是文本' })
  @MaxLength(50, { message: '关键字不能超过 50 字' })
  @IsOptional()
  keyword?: string;
}
