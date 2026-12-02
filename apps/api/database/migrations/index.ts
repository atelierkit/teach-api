// 内部依赖
import { InitSchema1795815854626 } from './1795815854626-init-schema.js';
import { AddKnowledgePoints1795826240496 } from './1795826240496-AddKnowledgePoints.js';
import { AddReviewSchedule1795832458981 } from './1795832458981-AddReviewSchedule.js';
import { UniqueStudentAccount1795913802116 } from './1795913802116-UniqueStudentAccount.js';
import { AddQuestionAnalysis1796207343606 } from './1796207343606-AddQuestionAnalysis.js';

/**
 * 迁移登记表
 *
 * 注：TypeORM 需要**显式**拿到迁移类（ESM 下不能用 glob 字符串，
 * `dist` 里也没有 `.ts` 源文件）。新建迁移后把类加进这个数组，
 * 按时间戳升序；`AppDataSource`、`AppModule` 与 CLI 都只认这一处。
 */
export const MIGRATIONS: Function[] = [
  InitSchema1795815854626,
  AddKnowledgePoints1795826240496,
  AddReviewSchedule1795832458981,
  UniqueStudentAccount1795913802116,
  AddQuestionAnalysis1796207343606,
];
