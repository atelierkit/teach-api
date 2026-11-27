/**
 * 采集图片的状态
 *
 * 注：这是**处理进度**，不是学习进度 —— 学习进度在 `teach_wrong_questions.status`。
 * 两者混在一起会导致"一张图里 3 题已掌握、3 题待复习"无法表达。
 */
export const CAPTURE_PENDING = 'pending';
/** 已切题并提交题目 */
export const CAPTURE_PARSED = 'parsed';
/** 图片已清理（保留记录，便于统计与审计） */
export const CAPTURE_ARCHIVED = 'archived';
/** 用户放弃这张图 */
export const CAPTURE_DISCARDED = 'discarded';
/** 图片状态取值 */
export const CAPTURE_STATUSES = [
  CAPTURE_PENDING,
  CAPTURE_PARSED,
  CAPTURE_ARCHIVED,
  CAPTURE_DISCARDED,
] as const;
/** 图片状态 */
export type CaptureStatus = (typeof CAPTURE_STATUSES)[number];

/** 来源：WorkBuddy 桌面端 agent */
export const CAPTURE_SOURCE_WORKBUDDY = 'workbuddy';
/** 来源：H5 采集页（暂未实现，预留） */
export const CAPTURE_SOURCE_H5 = 'h5';
