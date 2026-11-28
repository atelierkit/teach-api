// 内部依赖
// 注：这里**直接引实体文件，不走 `@shared` 桶**。桶会把 redis / email / 各 service
// 一并拉起来，迁移 CLI 只是建表却要先加载整套服务（实测多花 3 秒以上，单测里直接超时），
// 而实体只依赖 typeorm 与几个常量。
import { ApiKeyEntity } from '../shared/api-key/api-key.entity.js';
import { OperateEntity } from '../shared/operate/operate.entity.js';
import { ReqEntity } from '../shared/req/req.entity.js';
import { RoleEntity, RoleLogEntity } from '../shared/role/role.entity.js';
import {
  SettingEntity,
  SettingLogEntity,
} from '../shared/setting/setting.entity.js';
import { UserEntity, UserLogEntity } from '../shared/user/user.entity.js';
import { CaptureImageEntity } from '../capture/capture-image.entity.js';
import { KnowledgePointEntity } from '../knowledge/knowledge-point.entity.js';
import { StudentEntity } from '../student/student.entity.js';
import { StudentRelationEntity } from '../student/student-relation.entity.js';
import { WrongQuestionEntity } from '../wrong-question/wrong-question.entity.js';

/**
 * 建库要覆盖的实体清单（唯一来源）
 *
 * 为什么是显式清单而不是 `autoLoadEntities`：
 * 迁移是"照这份清单建库"的，而 `autoLoadEntities` 只登记**被 `forFeature` 引用的**实体 ——
 * 一旦某个模块忘了 `forFeature`，同步模式下不会有任何症状（表早就在了），
 * 迁移却会少建一张表，直到换新库才炸。清单写死 + `entities.spec.ts` 对着磁盘上的
 * `*.entity.ts` 反向核对，才能把"新增实体却忘了登记"挡在提交门禁上。
 *
 * ⚠️ 新增实体时**两处都要改**：这里 + 一条新迁移（`yarn migration:generate`）。
 */
export const ENTITIES = [
  ApiKeyEntity,
  CaptureImageEntity,
  KnowledgePointEntity,
  OperateEntity,
  ReqEntity,
  RoleEntity,
  RoleLogEntity,
  SettingEntity,
  SettingLogEntity,
  StudentEntity,
  StudentRelationEntity,
  UserEntity,
  UserLogEntity,
  WrongQuestionEntity,
];

/**
 * 声明了 `@Entity` 但**不登记**的实体
 *
 * 注：`StudentLogEntity`（`teach_students_logs`）目前只有实体声明，没有任何服务写入，
 * 也从未在任何库上建过表（`autoLoadEntities` 时代它就没被 `forFeature` 引用）。
 * 登记它会凭空多出一张空表，让"新库"和"现有库"结构不一致 —— 等真要做学生档案审计时，
 * 再连同写入逻辑一起补一条迁移。
 */
export const UNREGISTERED_ENTITIES = ['teach_students_logs'];
