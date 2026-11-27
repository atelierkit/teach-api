/**
 * 错题的状态（学习进度）
 *
 * 注：只有 `confirmed` 之后的题目参与掌握度统计；`draft` 是"agent 刚识别、人还没看"。
 */
export const QUESTION_DRAFT = 'draft';
/** 已确认入库 */
export const QUESTION_CONFIRMED = 'confirmed';
/** 复习中 */
export const QUESTION_REVIEWING = 'reviewing';
/** 已掌握 */
export const QUESTION_MASTERED = 'mastered';
/** 丢弃，注：不删行，保留可追溯 */
export const QUESTION_DISCARDED = 'discarded';
/** 题目状态取值 */
export const QUESTION_STATUSES = [
  QUESTION_DRAFT,
  QUESTION_CONFIRMED,
  QUESTION_REVIEWING,
  QUESTION_MASTERED,
  QUESTION_DISCARDED,
] as const;
/** 题目状态 */
export type QuestionStatus = (typeof QUESTION_STATUSES)[number];

/** 题型：填空 */
export const TYPE_FILL = 'fill';
/** 题型：选择 */
export const TYPE_CHOICE = 'choice';
/** 题型：解答 */
export const TYPE_SOLVE = 'solve';
/** 题型：判断 */
export const TYPE_JUDGE = 'judge';
/** 题型取值 */
export const QUESTION_TYPES = [
  TYPE_FILL,
  TYPE_CHOICE,
  TYPE_SOLVE,
  TYPE_JUDGE,
] as const;
/** 题型 */
export type QuestionType = (typeof QUESTION_TYPES)[number];

/** 判定：对 */
export const VERDICT_RIGHT = 'right';
/** 判定：错 */
export const VERDICT_WRONG = 'wrong';
/** 判定：无法判断（没有红笔痕迹，学生也没说） */
export const VERDICT_UNKNOWN = 'unknown';
/** 判定取值 */
export const VERDICTS = [
  VERDICT_RIGHT,
  VERDICT_WRONG,
  VERDICT_UNKNOWN,
] as const;
/** 判定 */
export type Verdict = (typeof VERDICTS)[number];

/**
 * 错因标签
 *
 * 注：**图片里没有错因**，只有对错。错因主要来自学生提交时那句补充说明
 * （"第 3 题我忘了一正一负"），由 agent 映射到下列标签，原话另存 `capture_images.note`。
 */
export const CAUSE_CONCEPT = 'concept';
/** 计算失误 */
export const CAUSE_CALC = 'calc';
/** 审题错误 */
export const CAUSE_READING = 'reading';
/** 粗心 */
export const CAUSE_CARELESS = 'careless';
/** 不会做 */
export const CAUSE_UNKNOWN = 'unknown';
/** 错因取值 */
export const CAUSE_TAGS = [
  CAUSE_CONCEPT,
  CAUSE_CALC,
  CAUSE_READING,
  CAUSE_CARELESS,
  CAUSE_UNKNOWN,
] as const;
/** 错因 */
export type CauseTag = (typeof CAUSE_TAGS)[number];

/** 掌握度来源：学生自评 */
export const MASTERY_SOURCE_STUDENT = 'student';
/** 掌握度来源：家长评定 */
export const MASTERY_SOURCE_PARENT = 'parent';
/** 掌握度来源：按复习结果自动推算 */
export const MASTERY_SOURCE_AUTO = 'auto';
/** 掌握度来源取值 */
export const MASTERY_SOURCES = [
  MASTERY_SOURCE_STUDENT,
  MASTERY_SOURCE_PARENT,
  MASTERY_SOURCE_AUTO,
] as const;
/** 掌握度来源 */
export type MasterySource = (typeof MASTERY_SOURCES)[number];
