# AGENTS.md — 教辅项目 · 后端（teach-api）

> 教辅项目的后端服务。**派生自 `atelierkit/api`**（2026-11-27 新建仓库拷入），
> 已裁掉 `cloud` / `tencent` / `aliyun` / `data` 四个云资源域与 `apps/worker`。
> 方案文档在个人工具平台工作区：`teach-project-plan-2026-11-27.md`、`teach-account-relation-design-2026-11-27.md`。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `apps/api` | 唯一的应用（NestJS，ESM） |
| `apps/api/shared` | 跨模块共享：auth / token / user / role / operate / req / setting / setup / email / redis / queue / storage / monitor |
| `apps/api/{auth,admin}` | 登录与访问控制、系统配置与日志 |
| `apps/api/student` | 学生档案与家长关联（**权限判定的唯一入口**：`student.scope.ts` + `StudentService.scopeOf`） |
| `apps/api/capture` | 采集图片（`teach_capture_images`）；M2 已完成两接口 |
| `apps/api/wrong-question` | 错题（`teach_wrong_questions`）；M2 已完成切题入库 |
| `apps/api/shared/api-key` | 学生 API Key（`teach_api_keys`，**Key 即身份**，一人一把） |
| `apps/api/database` | 数据源参数、实体清单 `ENTITIES`、迁移（**表结构的唯一来源**，见 `docs/database.md`） |
| `apps/api/knowledge` | 知识点（`teach_knowledge_points`，扁平共享词表；**不提供删除**，下线用 `status:false`） |
| `apps/api/review` | 复习（队列 / 结果 / 掌握；三档间隔调度与 `+08:00` 日界见 `review.schedule.ts`） |
| `apps/api/stats` | 统计聚合（总览 / 知识点分布；口径与「按天复习量」的限制见 `stats.aggregate.ts` 注释） |
| `libs/` | 空占位，暂无共享库 |
| `apps/api/test` | e2e 辅助 |

- 生产产物在 `dist/apps/api/`，入口 `dist/apps/api/main.js`。
- 路径别名只有 **`@shared`**（→ `apps/api/shared/index.ts`）。模块之间一律走相对路径，不新增 `@teach` 之类别名。

## ESM 铁律（两条，违反即运行时报错）

1. **内部相对导入必须带 `.js` 后缀**：`import { X } from './x.service.js'`。
2. **不用桶文件互相导入**：ESM 下会因 TDZ 抛 `Cannot access 'X' before initialization`。
   `shared/index.ts` **只对外聚合**，`shared/` 内部不许反向引用它。

## 来源与分叉说明（重要）

本仓库复制自 `atelierkit/api`（基线提交 `5341c01`，2026-11-23）。

**复制之后，两边的认证模块各自独立演进，不再同步。** 具体含义：

- `shared/{auth,token,user,role}` 与 `apps/api/{auth,admin}` 在本仓库可以自由修改、重构、增删，不需要对照上游；
- **没有"冻结区"这一说**，也不需要与 `atelierkit/api` 保持形状一致；
- 反过来同样成立：上游后续对认证的改动**不会**传导到本仓库，需要时按需求重写，而不是搬运；
- 保留来源记录的目的只有两个：MIT 许可的归属、以及排查历史问题时知道这段代码的出处。

⚠️ **唯一需要主动关注的是安全**：依赖漏洞（`jose` / 加密库 / `pg` 等）的修复不会自动共享。
升级依赖时两个仓库各评一次，不要假设"另一边会处理"。

## 本项目的额外约定

| 约定 | 说明 |
| --- | --- |
| 表前缀 | 全部 `teach_`，审计表 `teach_xxx_logs`，迁移台账 `teach_migrations` |
| **表结构** | **只由迁移决定，`synchronize` 恒为 `false`**。改实体必须配一条迁移（`yarn migration:generate`），新增实体还要登记进 `database/entities.ts` 的 `ENTITIES`（`entities.spec.ts` 会对着磁盘上的 `*.entity.ts` 核对）。命令与已有库的基线做法见 `docs/database.md` |
| 两种凭据 | 浏览器 JWT（`TokenGuard`）与 agent `X-Api-Key`（`ApiKeyGuard` + `@RequireScope()`）**并存且互不替代** |
| 错误形状 | 校验失败返回**逐字段**原因 `{ code, message, fields: [{ field, reason }] }`，agent 依赖它自愈 |
| 录入幂等 | `dedupe_key = sha256(图片字节)`，重复上传返 `200 + deduped:true`（**不可返 409**，会让 agent 陷入重试） |
| 权限 | 禁止散落 `role === 'xxx'`；纯函数在 `apps/api/student/student.scope.ts`（`resolveStudentScope` / `canAccessStudent` / `canAdministerStudents`），运行时入口是 `StudentService.scopeOf()`。**越权一律抛 404 而不是 403**，避免泄露「这个 ID 存在」 |
| 角色 | 内置 `admin` / `parent` / `student` 由初始化事务写入 `teach_roles`（`seedRoles`），`teacher` 预留未启用 |
| 文件存储 | 走 `shared/storage` 的 `FileStorage` 接口，不要直接 `fs.writeFile` |

## 日志口径

- 级别由 `apps/api/log.options.ts` 的 `resolveLogLevels()` 决定：默认 `error / warn / log`，`LOG_LEVEL` 可临时放开。**不要在入口硬编码级别数组**。
- 请求路径上**不许**打 `debug` 或 `log`（每请求刷屏会把真故障淹掉）；`log` 只用于状态变更（启动摘要、初始化完成等）。
- 恢复类事件用 `warn`（现场常把 `LOG_LEVEL` 收窄成 `error`，`log` 会被滤掉）。

## 提交门禁

- `.husky/pre-commit`：`oxlint --type-aware apps/ libs/` → `vitest run`，任一失败即拒绝提交。
- **不要用 `git commit --no-verify` 绕过**；确认是环境问题（缺 PG/Redis）时说明原因，由用户决定。
- 钩子只跑单测；`yarn test:e2e` 需要真实 PG + Redis，手工执行。
- 覆盖率门槛在 `vitest.config.ts` 的 `coverage.thresholds`，只有 `yarn test:cov` 校验，**CI 跑它** —— 本地绕过会在 CI 红。

## 测试的既有坑

- 带 `@Type()` 的 DTO 用例必须自己 `import 'reflect-metadata'`（vitest 不走 Nest 引导）。
- 参数装饰器要从 `ROUTE_ARGS_METADATA` 取 `factory` 才能单测。
- **vitest 不做类型检查**（`tsconfig.app.json` 排除了 `*.spec.ts`），spec 的类型错误要另跑 `tsc --noEmit` 才看得见。
- 纯逻辑（状态迁移、幂等键、复习调度）必须抽成独立文件再测，不要塞进 controller。

## 文件存储

- 业务只依赖 `shared/storage` 的 `FileStorage`（`put` / `remove` / `url`），**DB 只存 key，不存 URL**。
- `STORAGE_DRIVER=local|s3`：`local` 落 `UPLOAD_DIR` 并由 `/static/` 托管；`s3` 走 MinIO / OSS / S3。
- S3 一律**私有桶 + 预签名 GET**（默认 1 小时）：`url()` 是异步的，调用方必须 `await`。
- 写入/删除用内部地址 `S3_ENDPOINT`，签名用对外地址 `S3_PUBLIC_ENDPOINT` —— 签名包含 Host，
  两者混用会 `SignatureDoesNotMatch`；MinIO 必须 `forcePathStyle`。
- 配置缺失时**直接报错**，不静默回退本地（否则容器重建即丢文件）。

## 环境

- `.env` 从 `.env.example` 复制，**不入库**。
- 数据库用独立库 `teach`（与 `atelierkit/api` 共用 PostgreSQL 实例，不同库）。
- **启动不会建表**：新库先 `yarn migration:run`。`MIGRATIONS_RUN=true` 可让启动时自动迁移（单实例才开）。
